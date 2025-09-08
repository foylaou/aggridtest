/**
 * 民國格式日期工具
 * 提供多種格式轉換函式，支援 ISO 日期與民國年制。
 */
export const ROCformatDateTools = {
  /**
   * 將 ISO 日期字串轉換為 `YYYY/MM/DD` 格式
   *
   * @param {string} isoString ISO 8601 格式的日期字串
   * @returns {string} `YYYY/MM/DD` 格式的日期
   */
  formatDate: (isoString: string): string => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour12: false
    }).format(date);
  },

  /**
   * 將 ISO 日期字串轉換為 `YYYY/MM/DD HH:mm` 格式
   *
   * @param {string} isoString ISO 8601 格式的日期字串
   * @returns {string} `YYYY/MM/DD HH:mm` 格式的日期時間
   */
  formatDateTime: (isoString: string): string => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date);
  },

  /**
   * 將 ISO 日期字串轉換為民國年制格式 `YYY/MM/DD HH:mm`
   *
   * @param {string} isoString ISO 8601 格式的日期字串
   * @returns {string} `YYY/MM/DD HH:mm` 格式的民國日期時間
   */
  formatDateTimeROC: (isoString: string): string => {
    const date = new Date(isoString);
    const year = date.getFullYear() - 1911; // 轉換為民國年
    const formattedDate = new Intl.DateTimeFormat('zh-TW', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date);

    return `${year}/${formattedDate}`;
  },

  /**
   * 將 ISO 日期字串轉換為完整民國年格式 `民國YYY年MM月DD日`
   *
   * @param {string} isoDate ISO 8601 格式的日期字串
   * @returns {string} `民國YYY年MM月DD日` 格式的日期
   */
  formatISOToROC: (isoDate: string): string => {
    const date = new Date(isoDate);
    const rocYear = date.getFullYear() - 1911; // 計算民國年
    const month = date.getMonth() + 1; // getMonth() 從 0 開始，所以 +1
    const day = date.getDate();

    return `民國${rocYear}年${month}月${day}日`;
  }
};

// 時間轉換工具類
// 改進的時間轉換工具類
export class TimeUtils {
  // 獲取用戶時區
  static getUserTimeZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  // 根據地理位置獲取時區
  static async getTimeZoneByLocation(): Promise<string> {
    try {
      const position = await this.getCurrentPosition();
      const { latitude, longitude } = position.coords;
      return this.getUserTimeZone();
    } catch (error) {
      console.warn('無法獲取地理位置，使用系統時區:', error);
      return this.getUserTimeZone();
    }
  }

  // 獲取當前位置
  static getCurrentPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('瀏覽器不支援地理位置'));
        return;
      }

      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 300000
      });
    });
  }

  // 解析各種可能的日期格式
  static parseDate(dateString: string): Date {
    if (!dateString) {
      throw new Error('日期字串不能為空');
    }

    let date = new Date(dateString);

    // 如果直接解析失敗，嘗試其他格式
    if (isNaN(date.getTime())) {
      // 嘗試解析常見的格式
      const patterns = [
        /^(\d{4})-(\d{2})-(\d{2})$/, // YYYY-MM-DD
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/, // YYYY-MM-DD'T'HH:mm:ss
        /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/, // YYYY-MM-DD HH:mm:ss
        /^(\d{4})\/(\d{2})\/(\d{2})$/, // YYYY/MM/DD
        /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})$/, // YYYY/MM/DD HH:mm:ss
      ];

      for (const pattern of patterns) {
        const match = dateString.match(pattern);
        if (match) {
          // 根據匹配結果構建日期
          if (match.length === 4) {
            // 只有日期
            date = new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
          } else if (match.length === 7) {
            // 日期和時間
            date = new Date(
              parseInt(match[1]),
              parseInt(match[2]) - 1,
              parseInt(match[3]),
              parseInt(match[4]),
              parseInt(match[5]),
              parseInt(match[6])
            );
          }
          break;
        }
      }
    }

    // 檢查是否為有效日期
    if (isNaN(date.getTime())) {
      console.error('無法解析日期:', dateString);
      throw new Error(`無法解析日期: ${dateString}`);
    }

    return date;
  }

  // UTC 轉換為本地時間（改進版）
  static utcToLocal(utcString: string, format: 'full' | 'date' | 'time' | 'datetime' = 'datetime'): string {
    if (!utcString) return '';

    try {
      // console.log('原始時間字串:', utcString); // 調試用

      let date: Date;

      // 檢查是否已經包含時區資訊
      if (utcString.includes('Z') || utcString.match(/[+-]\d{2}:\d{2}$/)) {
        // 已經是 UTC 或帶時區的時間
        date = new Date(utcString);
      } else {
        // 假設是 UTC 時間，添加 'Z' 後綴
        date = new Date(utcString + 'Z');

        // 如果添加 Z 後綴解析失敗，嘗試其他方式
        if (isNaN(date.getTime())) {
          date = this.parseDate(utcString);
          // 如果原始字串沒有時區資訊，假設它是 UTC
          const utcDate = new Date(Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            date.getHours(),
            date.getMinutes(),
            date.getSeconds(),
            date.getMilliseconds()
          ));
          date = utcDate;
        }
      }

      // console.log('解析後的日期:', date.toISOString()); // 調試用
      // console.log('本地時間:', date.toLocaleString('zh-TW')); // 調試用

      const timeZone = this.getUserTimeZone();

      switch (format) {
        case 'full':
          return date.toLocaleString('zh-TW', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            weekday: 'long',
            hour12: false
          });

        case 'date':
          return date.toLocaleDateString('zh-TW', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          });

        case 'time':
          return date.toLocaleTimeString('zh-TW', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          });

        case 'datetime':
        default:
          return date.toLocaleString('zh-TW', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          });
      }
    } catch (error) {
      console.error('時間轉換失敗:', error, '原始字串:', utcString);
      return utcString;
    }
  }

  // 獲取相對時間（多久前）
  static getRelativeTime(utcString: string): string {
    if (!utcString) return '';

    try {
      let date: Date;

      // 使用相同的解析邏輯
      if (utcString.includes('Z') || utcString.match(/[+-]\d{2}:\d{2}$/)) {
        date = new Date(utcString);
      } else {
        date = new Date(utcString + 'Z');
        if (isNaN(date.getTime())) {
          const parsedDate = this.parseDate(utcString);
          date = new Date(Date.UTC(
            parsedDate.getFullYear(),
            parsedDate.getMonth(),
            parsedDate.getDate(),
            parsedDate.getHours(),
            parsedDate.getMinutes(),
            parsedDate.getSeconds()
          ));
        }
      }

      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMinutes < 1) return '剛剛';
      if (diffMinutes < 60) return `${diffMinutes}分鐘前`;
      if (diffHours < 24) return `${diffHours}小時前`;
      if (diffDays < 7) return `${diffDays}天前`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)}週前`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)}個月前`;
      return `${Math.floor(diffDays / 365)}年前`;
    } catch (error) {
      console.error('相對時間計算失敗:', error);
      return utcString;
    }
  }

  // 格式化時間戳
  static formatTimestamp(timestamp: number, format: 'full' | 'date' | 'time' | 'datetime' = 'datetime'): string {
    const date = new Date(timestamp);
    return this.utcToLocal(date.toISOString(), format);
  }

  // 檢查是否為今天（考慮本地時區）
  static isToday(utcString: string): boolean {
    try {
      let date: Date;

      if (utcString.includes('Z') || utcString.match(/[+-]\d{2}:\d{2}$/)) {
        date = new Date(utcString);
      } else {
        date = new Date(utcString + 'Z');
        if (isNaN(date.getTime())) {
          const parsedDate = this.parseDate(utcString);
          date = new Date(Date.UTC(
            parsedDate.getFullYear(),
            parsedDate.getMonth(),
            parsedDate.getDate(),
            parsedDate.getHours(),
            parsedDate.getMinutes(),
            parsedDate.getSeconds()
          ));
        }
      }

      const today = new Date();
      return date.toLocaleDateString('zh-TW') === today.toLocaleDateString('zh-TW');
    } catch {
      return false;
    }
  }

  // 檢查是否為昨天（考慮本地時區）
  static isYesterday(utcString: string): boolean {
    try {
      let date: Date;

      if (utcString.includes('Z') || utcString.match(/[+-]\d{2}:\d{2}$/)) {
        date = new Date(utcString);
      } else {
        date = new Date(utcString + 'Z');
        if (isNaN(date.getTime())) {
          const parsedDate = this.parseDate(utcString);
          date = new Date(Date.UTC(
            parsedDate.getFullYear(),
            parsedDate.getMonth(),
            parsedDate.getDate(),
            parsedDate.getHours(),
            parsedDate.getMinutes(),
            parsedDate.getSeconds()
          ));
        }
      }

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      return date.toLocaleDateString('zh-TW') === yesterday.toLocaleDateString('zh-TW');
    } catch {
      return false;
    }
  }

  // 智能時間顯示
  static smartTimeDisplay(utcString: string): string {
    if (!utcString) return '';

    try {
      if (this.isToday(utcString)) {
        return '今天 ' + this.utcToLocal(utcString, 'time');
      } else if (this.isYesterday(utcString)) {
        return '昨天 ' + this.utcToLocal(utcString, 'time');
      } else {
        let date: Date;

        if (utcString.includes('Z') || utcString.match(/[+-]\d{2}:\d{2}$/)) {
          date = new Date(utcString);
        } else {
          date = new Date(utcString + 'Z');
          if (isNaN(date.getTime())) {
            const parsedDate = this.parseDate(utcString);
            date = new Date(Date.UTC(
              parsedDate.getFullYear(),
              parsedDate.getMonth(),
              parsedDate.getDate(),
              parsedDate.getHours(),
              parsedDate.getMinutes(),
              parsedDate.getSeconds()
            ));
          }
        }

        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 7) {
          return this.utcToLocal(utcString, 'datetime');
        } else {
          return this.utcToLocal(utcString, 'date');
        }
      }
    } catch (error) {
      console.error('智能時間顯示失敗:', error);
      return utcString;
    }
  }

  // 調試用：顯示時間轉換的詳細資訊
  static debugTimeConversion(utcString: string): void {
    console.group('時間轉換調試');
    // console.log('原始字串:', utcString);
    // console.log('是否包含時區資訊:', utcString.includes('Z') || !!utcString.match(/[+-]\d{2}:\d{2}$/));

    try {
      const date1 = new Date(utcString);
      // console.log('直接解析結果:', date1.toString(), '有效:', !isNaN(date1.getTime()));

      const date2 = new Date(utcString + 'Z');
      // console.log('加 Z 後解析結果:', date2.toString(), '有效:', !isNaN(date2.getTime()));

      // console.log('本地時間結果:', this.utcToLocal(utcString));
      // console.log('用戶時區:', this.getUserTimeZone());
    } catch (error) {
      console.error('解析錯誤:', error);
    }

    console.groupEnd();
  }
}
