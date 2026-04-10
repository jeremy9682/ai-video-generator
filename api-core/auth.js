const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;

// Validate required environment variables
if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Missing required environment variables: CLIENT_ID and CLIENT_SECRET');
}

const AUTH_URL = 'https://auth.haiper.ai/oauth/token';  // getAccessToken认证请求地址
const AUDIENCE = 'https://api1.haiper.ai/v1';  
const GRANT_TYPE = 'client_credentials';  

// 存储token
const TOKEN_FILE_PATH = path.join(__dirname, '..', 'api-data', 'token.json');
let accessTokenCache = null;
let tokenExpiryTime = 0;

//  加载token
function loadTokenFromFile() {
    if (fs.existsSync(TOKEN_FILE_PATH)) {
        const data = fs.readFileSync(TOKEN_FILE_PATH, 'utf-8');
        try {
            const tokenData = JSON.parse(data);
            if (tokenData.expires_at > Date.now() / 1000) {
                accessTokenCache = tokenData.access_token;
                tokenExpiryTime = tokenData.expires_at;
            }
        } catch (error) {
            console.warn('Failed to parse token.json:', error.message);
        }
    }
}

function saveTokenToFile(accessToken, expiresIn) {
    const expiresAt = Math.floor(Date.now() / 1000) + expiresIn;
    const tokenData = {
        access_token: accessToken,
        expires_in: expiresIn,
        expires_at: expiresAt
    };

    fs.writeFileSync(TOKEN_FILE_PATH, JSON.stringify(tokenData, null, 2), 'utf-8');
}


async function getAccessToken() {

    loadTokenFromFile();
    if (accessTokenCache && tokenExpiryTime > Date.now() / 1000) {
        return accessTokenCache;
    }

    const headers = {
        'Content-Type': 'application/json',
    };

    const body = {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        audience: AUDIENCE,
        grant_type: GRANT_TYPE,
    };

    try {
        const response = await axios.post(AUTH_URL, body, { headers });
        const data = response.data;
        accessTokenCache = data.access_token;
        tokenExpiryTime = Math.floor(Date.now() / 1000) + data.expires_in; // 令牌过期时间

        saveTokenToFile(accessTokenCache, data.expires_in);

        return accessTokenCache;
    } catch (error) {
        console.error('获取访问令牌失败:', error.response ? error.response.data : error.message);
        throw error;
    }
}

module.exports = { getAccessToken };
