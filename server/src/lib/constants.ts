import "dotenv/config";

const APP_URL_LOCAL = process.env.NEXT_APP_lOCAL;
const APP_URL_LIVE = process.env.NEXT_APP_LIVE;
const DEV_MODE = true;
export const APP_URL = DEV_MODE ? APP_URL_LOCAL : APP_URL_LIVE; 