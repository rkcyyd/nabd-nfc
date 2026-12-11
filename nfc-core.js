/**
 * نبض NFC — Core Web NFC Engine, WSC Wi-Fi Binary Encoder, vCard & Simulator
 */
(function (global) {
  'use strict';

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');

  const SIM_STORAGE_KEY = 'nabd_nfc_virtual_tag_v1';

  /**
   * Check Web NFC capability & environment
   */
  function getEnvironmentStatus() {
    const hasNDEF = typeof window !== 'undefined' && 'NDEFReader' in window;
    const isSecure = typeof window !== 'undefined' && window.isSecureContext;
    const ua = navigator.userAgent || '';
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);

    if (hasNDEF && isSecure) {
      return {
        supported: true,
        code: 'READY',
        title: 'جاهز للبرمجة المباشرة (Web NFC مفعل)',
        desc: 'يمكنك الكتابة والقراءة مباشرة على قطع الـ NFC من هذا المتصفح.'
      };
    }
    if (!isSecure) {
      return {
        supported: false,
        code: 'NO_HTTPS',
        title: 'مطلوب اتصال آمن (HTTPS) لتفعيل NFC',
        desc: 'افتح الموقع عبر رابط HTTPS على Chrome للأندرويد، أو فعّل "وضع المحاكاة" للتجربة الآن.'
      };
    }
    if (isIOS) {
      return {
        supported: false,
        code: 'IOS',
        title: 'متصفح آيفون لا يدعم Web NFC مباشرة',
        desc: 'للبرمجة المباشرة افتح الرابط على جوال أندرويد (Chrome)، أو فعّل "وضع المحاكاة" للمعاينة.'
      };
    }
    if (!isAndroid) {
      return {
        supported: false,
        code: 'DESKTOP',
        title: 'أنت تتصفح من الكمبيوتر — فعّل وضع المحاكاة للتجربة',
        desc: 'للبرمجة الحقيقية افتح الموقع من متصفح Chrome على جوالك الأندرويد عبر رابط HTTPS.'
      };
    }
    return {
      supported: false,
      code: 'UNSUPPORTED_BROWSER',
      title: 'المتصفح الحالي لا يدعم Web NFC',
      desc: 'يرجى فتح الموقع باستخدام متصفح Google Chrome (إصدار 89 أو أحدث) على أندرويد.'
    };
  }

  /**
   * Build WFA Wi-Fi Simple Configuration (application/vnd.wfa.wsc) binary TLV payload
   * Android natively prompts the user to connect to the Wi-Fi network on tap.
   */
  function encodeWifiWSC({ ssid, password = '', auth = 'WPA2', hidden = false }) {
    const ssidBytes = encoder.encode(ssid);
    const passBytes = encoder.encode(password);

    // Auth Type (0x1003): Open=0x0001, WPA=0x0002, WPA2=0x0020, WPA/WPA2=0x0022
    // Enc Type  (0x100F): None=0x0001, WEP=0x0002, TKIP=0x0004, AES=0x0008, AES+TKIP=0x000C
    let authCode = 0x0022;
    let encCode = 0x000C;
    if (auth === 'OPEN') {
      authCode = 0x0001;
      encCode = 0x0001;
    } else if (auth === 'WEP') {
      authCode = 0x0001;
      encCode = 0x0002;
    } else if (auth === 'WPA') {
      authCode = 0x0002;
      encCode = 0x0004;
    } else if (auth === 'WPA2') {
      authCode = 0x0020;
      encCode = 0x0008;
    }

    const parts = [];
    const pushTLV = (type, bytes) => {
      const buf = new Uint8Array(4 + bytes.length);
      buf[0] = (type >> 8) & 0xff;
      buf[1] = type & 0xff;
      buf[2] = (bytes.length >> 8) & 0xff;
      buf[3] = bytes.length & 0xff;
      buf.set(bytes, 4);
      parts.push(buf);
    };

    // Network Index (1)
    pushTLV(0x1026, new Uint8Array([0x01]));
    // SSID
    pushTLV(0x1045, ssidBytes);
    // Authentication Type
    pushTLV(0x1003, new Uint8Array([(authCode >> 8) & 0xff, authCode & 0xff]));
    // Encryption Type
    pushTLV(0x100F, new Uint8Array([(encCode >> 8) & 0xff, encCode & 0xff]));
    // Network Key (Password)
    if (auth !== 'OPEN' && passBytes.length > 0) {
      pushTLV(0x1027, passBytes);
    }
    // MAC Address (broadcast wildcard)
    pushTLV(0x1020, new Uint8Array([0xff, 0xff, 0xff, 0xff, 0xff, 0xff]));

    const innerLen = parts.reduce((sum, b) => sum + b.length, 0);
    const credential = new Uint8Array(4 + innerLen);
    // Credential TLV (0x100E)
    credential[0] = 0x10;
    credential[1] = 0x0E;
    credential[2] = (innerLen >> 8) & 0xff;
    credential[3] = innerLen & 0xff;

    let offset = 4;
    for (const part of parts) {
      credential.set(part, offset);
      offset += part.length;
    }

    return credential;
  }

  /**
   * Decode WFA Wi-Fi WSC binary payload back to readable fields
   */
  function decodeWifiWSC(dataView) {
    try {
      const bytes = new Uint8Array(dataView.buffer, dataView.byteOffset, dataView.byteLength);
      let pos = 0;
      const result = { ssid: '', password: '', auth: 'WPA2' };

      const parseBlock = (start, end) => {
        let i = start;
        while (i + 4 <= end) {
          const type = (bytes[i] << 8) | bytes[i + 1];
          const len = (bytes[i + 2] << 8) | bytes[i + 3];
          i += 4;
          if (i + len > end) break;
          const slice = bytes.subarray(i, i + len);
          if (type === 0x100E) {
            parseBlock(i, i + len);
          } else if (type === 0x1045) {
            result.ssid = decoder.decode(slice);
          } else if (type === 0x1027) {
            result.password = decoder.decode(slice);
          } else if (type === 0x1003 && len >= 2) {
            const code = (slice[0] << 8) | slice[1];
            if (code === 0x0001) result.auth = 'مفتوحة (Open)';
            else if (code === 0x0002) result.auth = 'WPA';
            else if (code === 0x0020) result.auth = 'WPA2';
            else result.auth = 'WPA/WPA2';
          }
          i += len;
        }
      };

      parseBlock(pos, bytes.length);
      return result;
    } catch {
      return null;
    }
  }

  /**
   * Build vCard 3.0 string
   */
  function encodeVCard({ fullName, phone, email, org, title, website }) {
    const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
    if (fullName) {
      lines.push(`FN:${fullName.trim()}`);
      lines.push(`N:;${fullName.trim()};;;`);
    }
    if (org) lines.push(`ORG:${org.trim()}`);
    if (title) lines.push(`TITLE:${title.trim()}`);
    if (phone) lines.push(`TEL;TYPE=CELL:${phone.trim()}`);
    if (email) lines.push(`EMAIL:${email.trim()}`);
    if (website) {
      let url = website.trim();
      if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      lines.push(`URL:${url}`);
    }
    lines.push('END:VCARD');
    return lines.join('\r\n');
  }

  /**
   * Build Web NFC NDEFRecordInit object from our high-level payload descriptor
   */
  function buildNDEFRecord(item) {
    switch (item.kind) {
      case 'url':
      case 'whatsapp':
      case 'phone':
      case 'sms':
      case 'email':
      case 'location':
      case 'social':
        return {
          recordType: 'url',
          data: item.uri
        };

      case 'text':
        return {
          recordType: 'text',
          lang: item.lang || 'ar',
          data: item.text
        };

      case 'wifi': {
        const wscBytes = encodeWifiWSC(item.wifi);
        return {
          recordType: 'mime',
          mediaType: 'application/vnd.wfa.wsc',
          data: wscBytes
        };
      }

      case 'vcard': {
        const vcardStr = encodeVCard(item.vcard);
        return {
          recordType: 'mime',
          mediaType: 'text/vcard',
          data: encoder.encode(vcardStr)
        };
      }

      default:
        return {
          recordType: 'text',
          data: String(item.summary || '')
        };
    }
  }

  /**
   * Estimate NDEF byte size for capacity meter (NTAG213: 144B, NTAG215: 504B, NTAG216: 888B)
   */
  function estimateNDEFBytes(records) {
    if (!records || !records.length) return 0;
    let total = 4; // TLV overhead
    for (const rec of records) {
      total += 5; // NDEF header overhead
      if (rec.recordType === 'mime') {
        total += (rec.mediaType ? rec.mediaType.length : 0);
      } else if (rec.recordType === 'text') {
        total += 3; // status + lang ('ar')
      }
      if (typeof rec.data === 'string') {
        // URL prefix compression saves ~7-11 bytes for https://
        let len = encoder.encode(rec.data).length;
        if (rec.recordType === 'url' && /^https?:\/\/(www\.)?/i.test(rec.data)) {
          len = Math.max(1, len - 7);
        }
        total += len;
      } else if (rec.data instanceof Uint8Array || ArrayBuffer.isView(rec.data)) {
        total += rec.data.byteLength;
      }
    }
    return total;
  }

  /**
   * Decode incoming NDEFMessage into clean UI objects
   */
  function decodeNDEFMessage(message) {
    const decoded = [];
    for (const record of message.records) {
      const entry = {
        recordType: record.recordType,
        mediaType: record.mediaType || '',
        lang: record.lang || '',
        label: 'بيانات',
        display: '',
        href: null,
        rawText: ''
      };

      try {
        if (record.recordType === 'text') {
          const textDec = new TextDecoder(record.encoding || 'utf-8');
          const txt = textDec.decode(record.data);
          entry.label = 'نص';
          entry.display = txt;
          entry.rawText = txt;
        } else if (record.recordType === 'url') {
          const url = decoder.decode(record.data);
          entry.label = 'رابط / URI';
          entry.display = url;
          entry.href = url;
          entry.rawText = url;
        } else if (record.recordType === 'mime') {
          if (record.mediaType === 'application/vnd.wfa.wsc') {
            const wifi = decodeWifiWSC(record.data);
            entry.label = 'شبكة Wi-Fi';
            if (wifi && wifi.ssid) {
              entry.display = `اسم الشبكة: ${wifi.ssid}\nكلمة المرور: ${wifi.password || '(بدون كلمة مرور)'}\nالحماية: ${wifi.auth}`;
              entry.rawText = `${wifi.ssid} | ${wifi.password}`;
            } else {
              entry.display = 'بيانات شبكة Wi-Fi (WSC)';
            }
          } else if (record.mediaType === 'text/vcard' || record.mediaType === 'text/x-vcard') {
            const vcard = decoder.decode(record.data);
            entry.label = 'بطاقة تواصل (vCard)';
            entry.display = vcard;
            entry.rawText = vcard;
          } else {
            const txt = decoder.decode(record.data);
            entry.label = `MIME (${record.mediaType})`;
            entry.display = txt;
            entry.rawText = txt;
          }
        } else if (record.recordType === 'empty') {
          entry.label = 'قطعة فارغة';
          entry.display = 'لا توجد بيانات مخزنة على هذه القطعة.';
        } else {
          const txt = record.data ? decoder.decode(record.data) : '';
          entry.label = record.recordType || 'غير معروف';
          entry.display = txt || '(بيانات ثنائية)';
          entry.rawText = txt;
        }
      } catch {
        entry.display = '(تعذر فك ترميز هذا السجل)';
      }

      decoded.push(entry);
    }
    return decoded;
  }

  /**
   * Serialize/deserialize virtual tag for Simulation Mode
   */
  function saveVirtualTag(items, locked = false) {
    const payload = {
      serialNumber: '04:A3:7E:9C:2B:61:80',
      locked,
      updatedAt: new Date().toISOString(),
      items
    };
    localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(payload));
    return payload;
  }

  function loadVirtualTag() {
    try {
      const raw = localStorage.getItem(SIM_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      serialNumber: '04:A3:7E:9C:2B:61:80',
      locked: false,
      updatedAt: new Date().toISOString(),
      items: [
        {
          kind: 'url',
          label: 'رابط موقع',
          uri: 'https://nabd-nfc.app',
          summary: 'https://nabd-nfc.app'
        },
        {
          kind: 'text',
          label: 'نص',
          text: 'مرحباً بك في وضع المحاكاة من نبض NFC!',
          summary: 'مرحباً بك في وضع المحاكاة من نبض NFC!'
        }
      ]
    };
  }

  /**
   * Perform Real Web NFC Write
   */
  async function writeRealNFC(items, signal) {
    if (!('NDEFReader' in window)) {
      throw new Error('Web NFC غير مدعوم في هذا المتصفح.');
    }
    const ndef = new NDEFReader();
    const records = items.map(buildNDEFRecord);
    await ndef.write({ records }, { signal });
    return { serialNumber: 'NFC-TAG', byteSize: estimateNDEFBytes(records) };
  }

  /**
   * Perform Real Web NFC Read (single tap)
   */
  function readRealNFC(signal) {
    return new Promise(async (resolve, reject) => {
      if (!('NDEFReader' in window)) {
        reject(new Error('Web NFC غير مدعوم في هذا المتصفح.'));
        return;
      }
      try {
        const ndef = new NDEFReader();
        await ndef.scan({ signal });

        const onReading = (event) => {
          cleanup();
          const records = decodeNDEFMessage(event.message);
          resolve({
            serialNumber: event.serialNumber || 'غير متوفر',
            records
          });
        };

        const onError = () => {
          cleanup();
          reject(new Error('تعذرت قراءة القطعة. حاول تقريبها مجدداً بثبات.'));
        };

        const onAbort = () => {
          cleanup();
          reject(Object.assign(new Error('تم إلغاء العملية'), { name: 'AbortError' }));
        };

        const cleanup = () => {
          ndef.removeEventListener('reading', onReading);
          ndef.removeEventListener('readingerror', onError);
          if (signal) signal.removeEventListener('abort', onAbort);
        };

        ndef.addEventListener('reading', onReading);
        ndef.addEventListener('readingerror', onError);
        if (signal) signal.addEventListener('abort', onAbort);
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Erase Tag (writes empty record)
   */
  async function eraseRealNFC(signal) {
    if (!('NDEFReader' in window)) {
      throw new Error('Web NFC غير مدعوم في هذا المتصفح.');
    }
    const ndef = new NDEFReader();
    await ndef.write({ records: [{ recordType: 'empty' }] }, { signal });
  }

  /**
   * Make Tag Read-Only (Permanent!)
   */
  async function lockRealNFC(signal) {
    if (!('NDEFReader' in window)) {
      throw new Error('Web NFC غير مدعوم في هذا المتصفح.');
    }
    const ndef = new NDEFReader();
    if (typeof ndef.makeReadOnly !== 'function') {
      throw new Error('ميزة القفل للقراءة فقط غير مدعومة في هذا الإصدار من المتصفح.');
    }
    await ndef.makeReadOnly({ signal });
  }

  global.NFCCore = {
    getEnvironmentStatus,
    encodeWifiWSC,
    decodeWifiWSC,
    encodeVCard,
    buildNDEFRecord,
    estimateNDEFBytes,
    decodeNDEFMessage,
    saveVirtualTag,
    loadVirtualTag,
    writeRealNFC,
    readRealNFC,
    eraseRealNFC,
    lockRealNFC
  };
})(window);
