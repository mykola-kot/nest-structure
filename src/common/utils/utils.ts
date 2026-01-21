export const isLocal = process.env.NODE_ENV === 'local';
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isStaging = process.env.NODE_ENV === 'staging';
export const isProduction = !isLocal && !isDevelopment && !isStaging;

export const NO_SPECIAL_CHARS_REGEX = /^[^*|\":<>[\]{}`\\()';@&$]*$/;
export const IMAGE_FILE_TYPE_REGEX = /(jpg|jpeg|png|avif|webp|svg\+xml)$/;
export const SPECIAL_CHARS_REGEX_FOR_PASSWORD = /[!@#$%^&*(),.?":{}|<>+=_-]/;
