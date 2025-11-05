declare const process: { env: { REACT_APP_API_URL?: string } };
export const API_BASE_URL: string =
  (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL)
    ? process.env.REACT_APP_API_URL! : 'http://localhost:3000/api';
