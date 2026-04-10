const axios = require('axios');


// HaiperAPI 1.5 
    // @param {Object} params 请求参数
    // @param {string} params.prompt 文本提示，用于生成视频
    // @param {string} [params.negative_prompt] 可选，负面提示词
    // @param {string} [params.source_image] 可选，源图像的 URL（用于图像生成视频）
    // @param {string} [params.camera_movement] 可选，镜头运动类型（默认值 'none'）
    // @param {number} [params.seed] 可选，随机种子（默认值 -1）
    // @param {number} [params.duration] 可选，视频持续时间（默认值 2，支持 2, 4, 8）
    // @param {string} [params.aspect_ratio] 可选，视频长宽比（默认值 '16:9'，支持 '16:9', '9:16', '3:4', '4:3', '1:1'）
    // @param {boolean} [params.is_public] 可选，是否公开（默认值 true）
    // @param {string} accessToken 访问令牌
    // @returns {Promise<Object>} 返回包含生成 ID 的对象

    async function text2videoOrImage2video(params, accessToken) {
        const url = 'https://api1.haiper.ai/v1/jobs/generation-v2';
        const headers = {
            'x-vision-env': 'pro',
            'x-haiper-client': 'public',
            'x-haiper-auth': 'auth0',
            'authorization': `Bearer ${accessToken}`,
            'content-type': 'application/json',
        };
    
        // 构建请求体
        const requestBody = {
            prompt: params.prompt,
            negative_prompt: params.negative_prompt || undefined,
            config: {
                camera_movement: params.camera_movement || 'none',
            },
            settings: {
                seed: params.seed || -1,
                duration: params.duration || 4,
                aspect_ratio: params.aspect_ratio || '16:9',
            },
            is_public: params.is_public !== undefined ? params.is_public : true,
        };
    
        // 动态添加 source_image
        if (params.source_image) {
            requestBody.config.source_image = params.source_image;
        }
    
        console.log('Request Body:', JSON.stringify(requestBody, null, 2)); // 调试用
    
        try {
            const response = await axios.post(url, requestBody, { headers });
            return response.data.value; // 返回生成 ID
        } catch (error) {
            console.error('生成视频请求失败:', error.response ? error.response.data : error.message);
            throw error;
        }
    }
    


// 获取视频生成任务的状态
    // @param {string} generationId 生成任务的 ID
    // @param {string} accessToken 访问令牌
    // @returns {Promise<Object>} 返回任务状态和进度
async function getJobInfo(generationId, accessToken) {
    const url = `https://api1.haiper.ai/v1/jobs/${generationId}/status`;
    const headers = {
        'x-vision-env': 'pro',
        'x-haiper-client': 'public',
        'x-haiper-auth': 'auth0',
        'authorization': `Bearer ${accessToken}`,
    };

    try {
        const response = await axios.get(url, { headers });
        return response.data.value; 
    } catch (error) {
        console.error('获取任务状态失败:', error.response ? error.response.data : error.message);
        throw error;
    }
}


// 获取创作详情
    // @param {string} creationId 创作的唯一标识符（与 generation_id 相同）
    // @param {string} accessToken 访问令牌
    // @returns {Promise<Object>} 返回创作详情
async function getCreationDetail(creationId, accessToken) {
    const url = `https://api1.haiper.ai/v1/creation/${creationId}`;
    const headers = {
        'x-vision-env': 'pro',
        'x-haiper-client': 'public',
        'x-haiper-auth': 'auth0',
        'authorization': `Bearer ${accessToken}`,
    };

    try {
        const response = await axios.get(url, { headers });
        return response.data.value; // 返回 Creation Data
    } catch (error) {
        console.error('获取创作详情失败:', error.response ? error.response.data : error.message);
        throw error;
    }
}



// 获取无水印视频的 URL
    // @param {string} creationId 创作的唯一标识符
    // @param {string} accessToken 访问令牌
    // @returns {Promise<Object>} 返回无水印视频的 URL 和过期时间
async function getWatermarkFreeUrl(creationId, accessToken) {
    const url = `https://api1.haiper.ai/v1/creation/${creationId}/watermark-free-url`;
    const headers = {
        'x-vision-env': 'pro',
        'x-haiper-client': 'public',
        'x-haiper-auth': 'auth0',
        'authorization': `Bearer ${accessToken}`,
        'content-type': 'application/json',
    };

    try {
        const response = await axios.post(url, {}, { headers });
        return response.data.value; // 返回无水印视频 URL 和过期时间
    } catch (error) {
        console.error('获取无水印视频 URL 失败:', error.response ? error.response.data : error.message);
        throw error;
    }
}


module.exports = { text2videoOrImage2video, getJobInfo, getCreationDetail, getWatermarkFreeUrl };