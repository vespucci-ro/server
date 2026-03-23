/**
 * Format money values consistently across the application
 * @param {number} amount - The amount to format
 * @param {Object} options - Formatting options
 * @param {string} options.currency - Currency symbol (default: '$')
 * @param {string} options.locale - Locale for formatting (default: 'en-US')
 * @param {number} options.minimumFractionDigits - Minimum decimal places (default: 0)
 * @param {number} options.maximumFractionDigits - Maximum decimal places (default: 0)
 * @param {boolean} options.showSign - Whether to show + for positive numbers (default: false)
 * @returns {string} Formatted money string
 */
export function formatMoney(amount, options = {}) {
    const {
        currency = '$',
        locale = 'en-US',
        minimumFractionDigits = 0,
        maximumFractionDigits = 0,
        showSign = false
    } = options;

    // Handle null, undefined, or invalid values
    if (amount === null || amount === undefined || isNaN(amount)) {
        return `${currency}0`;
    }

    // Convert to number if it's a string
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // Format using Intl.NumberFormat for proper localization
    const formatter = new Intl.NumberFormat(locale, {
        minimumFractionDigits,
        maximumFractionDigits
    });

    const formattedNumber = formatter.format(Math.abs(numAmount));
    
    // Handle sign
    let sign = '';
    if (numAmount < 0) {
        sign = '-';
    } else if (showSign && numAmount > 0) {
        sign = '+';
    }

    return `${sign}${currency}${formattedNumber}`;
}

/**
 * Format money with abbreviated notation for large amounts (K, M, B, T)
 * @param {number} amount - The amount to format
 * @param {Object} options - Formatting options
 * @param {string} options.currency - Currency symbol (default: '$')
 * @param {number} options.threshold - Minimum amount to abbreviate (default: 10000)
 * @returns {string} Formatted money string with abbreviation
 */
export function formatMoneyAbbreviated(amount, options = {}) {
    const { currency = '$', threshold = 10000 } = options;
    
    if (amount === null || amount === undefined || isNaN(amount)) {
        return `${currency}0`;
    }

    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    const absAmount = Math.abs(numAmount);
    
    // Don't abbreviate if below threshold
    if (absAmount < threshold) {
        return formatMoney(numAmount, { currency });
    }

    const units = [
        { value: 1e12, symbol: 'T' },
        { value: 1e9, symbol: 'B' },
        { value: 1e6, symbol: 'M' },
        { value: 1e3, symbol: 'K' }
    ];

    for (const unit of units) {
        if (absAmount >= unit.value) {
            const value = absAmount / unit.value;
            let formatted;
            
            if (value >= 100) {
                formatted = value.toFixed(0);
            } else if (value >= 10) {
                formatted = value.toFixed(1);
            } else {
                formatted = value.toFixed(2);
            }
            
            // Remove trailing zeros after decimal point
            formatted = formatted.replace(/\.0+$|(\.\d*[1-9])0+$/, '$1');
            
            const sign = numAmount < 0 ? '-' : '';
            return `${sign}${currency}${formatted}${unit.symbol}`;
        }
    }

    return formatMoney(numAmount, { currency });
}

/**
 * Format money for display in transactions (with + or - sign)
 * @param {number} amount - The amount to format
 * @param {Object} options - Formatting options
 * @returns {string} Formatted money string with appropriate sign
 */
export function formatTransactionAmount(amount, options = {}) {
    return formatMoney(amount, { ...options, showSign: true });
}

/**
 * Format money with custom decimal places
 * @param {number} amount - The amount to format
 * @param {number} decimals - Number of decimal places (default: 2)
 * @param {Object} options - Additional formatting options
 * @returns {string} Formatted money string with decimals
 */
export function formatMoneyWithDecimals(amount, decimals = 2, options = {}) {
    return formatMoney(amount, {
        ...options,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}