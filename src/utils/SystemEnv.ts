


const SystemEnv = {
    getEnvironmentConfig: () => {
        const API_URL = process.env.API_URL || "http://ishabackend:8080";
        const DOMAIN = process.env.NEXT_PUBLIC_DOMAIN || "https://test-app.isafe.org.tw";
        const NODE_ENV = process.env.NODE_ENV || "development";
        const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
        const isDev = NODE_ENV === "development";

        return {
            API_URL,
            DOMAIN,
            NODE_ENV,
            isDev,
            BASE_PATH,
        };
    },

}
