// Sora Image API Service - 第三方图像生成服务

const API_HOST = 'https://grsai.dakka.com.cn';
const API_ENDPOINT = '/v1/draw/completions';
const RESULT_ENDPOINT = '/v1/draw/result';

const getApiKey = () => {
    const apiKey = import.meta.env.VITE_SORA_API_KEY;
    if (!apiKey) {
        throw new Error("VITE_SORA_API_KEY not found in environment variables");
    }
    return apiKey;
};

interface SoraImageResult {
    url: string;
    width: number;
    height: number;
}

interface SoraTaskResponse {
    code: number;
    msg: string;
    data: {
        id: string;
    };
}

interface SoraResultResponse {
    code: number;
    msg: string;
    data: {
        id: string;
        url?: string;
        width?: number;
        height?: number;
        progress: number;
        results?: SoraImageResult[];
        status: 'running' | 'succeeded' | 'failed';
        failure_reason?: string;
        error?: string;
    };
}

/**
 * 将 base64 图片上传到免费图床并获取 URL
 */
const uploadToImgBB = async (base64Image: string): Promise<string> => {
    // 清理 base64 字符串
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    // 使用 imgbb 免费图床 API
    const formData = new FormData();
    formData.append('image', cleanBase64);

    try {
        // 使用免费的 imgbb API (需要在 imgbb.com 注册获取 key，这里先尝试不用 key)
        // 如果失败，使用 0x0.st 作为备选
        const response = await fetch('https://0x0.st', {
            method: 'POST',
            body: (() => {
                const fd = new FormData();
                // 将 base64 转换为 blob
                const byteCharacters = atob(cleanBase64);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/jpeg' });
                fd.append('file', blob, 'photo.jpg');
                return fd;
            })()
        });

        if (response.ok) {
            const url = await response.text();
            console.log('Image uploaded to 0x0.st:', url.trim());
            return url.trim();
        }
    } catch (e) {
        console.log('0x0.st upload failed, trying alternative...');
    }

    // 如果上传失败，直接使用 data URL (某些 API 可能支持)
    console.log('Using data URL as fallback');
    return base64Image.startsWith('data:') ? base64Image : `data:image/jpeg;base64,${cleanBase64}`;
};

/**
 * 轮询获取生成结果
 */
const pollForResult = async (taskId: string, apiKey: string, maxAttempts = 60): Promise<string> => {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        console.log(`Polling attempt ${attempt + 1}/${maxAttempts} for task ${taskId}`);

        const response = await fetch(`${API_HOST}${RESULT_ENDPOINT}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({ id: taskId }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Poll error:', errorText);
            throw new Error(`Failed to poll result: ${response.status}`);
        }

        const result: SoraResultResponse = await response.json();
        console.log('Poll result:', result);

        if (result.code !== 0) {
            if (result.code === -22) {
                throw new Error('Task not found');
            }
            throw new Error(`API error: ${result.msg}`);
        }

        const data = result.data;

        if (data.status === 'failed') {
            throw new Error(`Generation failed: ${data.failure_reason || data.error || 'Unknown error'}`);
        }

        if (data.status === 'succeeded') {
            if (data.results && data.results.length > 0) {
                return data.results[0].url;
            } else if (data.url) {
                return data.url;
            }
            throw new Error('No image URL in successful response');
        }

        // 还在处理中，等待后重试
        await new Promise(resolve => setTimeout(resolve, 3000));
    }

    throw new Error('Timeout waiting for generation result');
};

/**
 * 使用 sora-image 生成专业头像图片
 */
export const generateProfessionalHeadshot = async (
    base64Image: string,
    suitPrompt: string,
    backgroundPrompt: string
): Promise<string> => {
    const apiKey = getApiKey();
    console.log('Starting image generation with sora-image API...');

    // 构建完整的提示词
    const prompt = `
    Transform the person in this image into a professional business headshot.
    Crucial: Preserve the facial identity, gender, age, skin tone, and facial features exactly as they are in the original photo.
    The person should be wearing: ${suitPrompt}.
    The background should be: ${backgroundPrompt}.
    Style: Photorealistic, 8k resolution, high-end corporate photography, soft studio lighting.
    Ensure the head and shoulders are properly framed. 
    IMPORTANT: The user may select clothing that doesn't traditionally match their gender. Keep the person's original gender and features, just apply the requested clothing style.
  `.trim();

    // 上传图片获取 URL
    console.log('Uploading image...');
    const imageUrl = await uploadToImgBB(base64Image);
    console.log('Image URL:', imageUrl.substring(0, 100) + '...');

    const requestBody = {
        model: 'sora-image',
        prompt: prompt,
        size: '2:3',
        variants: 1,
        urls: [imageUrl],
        webHook: '-1', // 使用 -1 立即返回任务 ID，然后轮询结果
    };

    console.log('Sending request to sora-image API...', { ...requestBody, urls: ['[IMAGE_URL]'] });

    try {
        const response = await fetch(`${API_HOST}${API_ENDPOINT}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify(requestBody),
        });

        const responseText = await response.text();
        console.log('API Response status:', response.status);
        console.log('API Response body:', responseText);

        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}: ${responseText}`);
        }

        // 解析响应获取任务 ID
        const taskResponse: SoraTaskResponse = JSON.parse(responseText);

        if (taskResponse.code !== 0) {
            throw new Error(`API error: ${taskResponse.msg}`);
        }

        const taskId = taskResponse.data.id;
        console.log('Task ID:', taskId);

        // 轮询获取结果
        console.log('Polling for result...');
        const resultUrl = await pollForResult(taskId, apiKey);
        console.log('Generation complete! Result URL:', resultUrl);

        return resultUrl;

    } catch (error) {
        console.error('Sora Image Generation Error:', error);
        throw error;
    }
};
