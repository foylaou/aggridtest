import axios from "axios";
import getAuthtoken from "@/services/Auth/serverAuthService";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_PATH || process.env.BASE_PATH || "";
const API = {
    authapi: () => {

        const apiInstance = axios.create({
            baseURL: `${BASE_URL}/proxy`,
            timeout: 10000,
        });

        // 添加请求拦截器
        apiInstance.interceptors.request.use(
            async (config) => {
                const token = await getAuthtoken(); // 从 Cookie 取得 Token

                if (token) {
                    config.headers.Authorization = `Bearer ${token.value}`;
                } else {
                    console.warn("⚠️ 无 Token，请求将不携带 Authorization");
                }

                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );



        return apiInstance;
    },
    //基礎api不挾帶Bearer token
    baseapi:()=>{
        const apiInstance = axios.create({
            baseURL: `${BASE_URL}/proxy`,   // API请求的基础路径
            timeout: 10000, // 超时设置
        });
        return apiInstance;
    }

};

export default API;
