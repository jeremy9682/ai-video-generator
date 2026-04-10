const express = require('express');
const { text2videoOrImage2video, getJobInfo, getWatermarkFreeUrl, } = require('./api-core/videoGeneration');
const { getAccessToken } = require('./api-core/auth');
const { addTask, updateTaskStatus, loadTasks } = require('./api-core/taskManager');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());


const API_DATA_PATH = path.join(__dirname, 'api-data');
if (!fs.existsSync(API_DATA_PATH)) {
    fs.mkdirSync(API_DATA_PATH);
}

const TASK_FILE_PATH = path.join(API_DATA_PATH, 'tasks.json');
if (!fs.existsSync(TASK_FILE_PATH)) {
    fs.writeFileSync(TASK_FILE_PATH, JSON.stringify({}, null, 2));
}


app.post('/generate-video', async (req, res) => {
    const { prompt, duration = 4, aspect_ratio = '16:9', source_image, camera_movement = 'none' } = req.body;

    if (!prompt) {
        return res.status(400).json({ error: '缺少必要参数prompt' });
    }

    try {
        const accessToken = await getAccessToken();
        const videoParams = { prompt, duration, aspect_ratio, source_image, camera_movement };

        // 提交生成任务
        console.log('提交新的视频生成任务...');
        const videoResult = await text2videoOrImage2video(videoParams, accessToken);
        const generationId = videoResult.generation_id;

        // 保存任务状态
        addTask(generationId, prompt, 'pending');

        // 查询任务状态
        console.log(`任务已提交，任务ID: ${generationId}`);
        const MAX_WAIT_TIME = 300000; // 5 minutes in milliseconds
        const startTime = Date.now();
        let jobStatus;
        do {
            jobStatus = await getJobInfo(generationId, accessToken);
            console.log(`任务ID: ${generationId}, 当前状态: ${jobStatus.status}`);

            if (jobStatus.status === 'pending' || jobStatus.status === 'processing') {
                // Check timeout before waiting
                if (Date.now() - startTime > MAX_WAIT_TIME) {
                    return res.status(408).json({ error: '任务超时，请求耗时超过5分钟' });
                }
                await new Promise((resolve) => setTimeout(resolve, 10000)); // 等待 10 秒重试
            } else if (jobStatus.status === 'succeed') {
                console.log('视频生成成功！');
                updateTaskStatus(generationId, 'succeed');

                // 获取无水印视频链接
                const watermarkFreeUrl = await getWatermarkFreeUrl(generationId, accessToken);
                console.log("无水印视频链接数据:", watermarkFreeUrl);

                return res.status(200).json({
                    message: '任务完成',
                    generationId,
                    videoUrl: watermarkFreeUrl.url,
                    expireTime: watermarkFreeUrl.expire_time,
                });
            } else if (jobStatus.status === 'failed') {
                updateTaskStatus(generationId, 'failed');
                return res.status(500).json({ error: '任务失败，请检查输入参数' });
            } else {
                return res.status(500).json({ error: `未知任务状态: ${jobStatus.status}` });
            }
        } while (true);
    } catch (error) {
        console.error('提交任务失败:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/tasks', (req, res) => {
    try {
        const tasks = loadTasks();
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ error: '无法加载任务数据' });
    }
});

// 启动服务
// const PORT = 3000;
const PORT = 8001;
app.listen(PORT, () => {
    console.log(`服务已启动， ${PORT}`);
});
