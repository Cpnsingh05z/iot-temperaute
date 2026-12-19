const LOCAL_API_URL = "http://localhost:5000";
const PRODUCTION_API_URL = "https://iot-temperaute.onrender.com";

export const API_BASE_URL = import.meta.env.DEV
  ? LOCAL_API_URL
  : PRODUCTION_API_URL;
