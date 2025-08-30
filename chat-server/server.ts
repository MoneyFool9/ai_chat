import * as http from 'http';
import axios from 'axios';
import dotenv from 'dotenv';
import { Stream } from 'stream';
import { createReadStream, existsSync, readFileSync } from 'fs';
import * as formdata from 'formidable';
import path from 'path';
import mime from 'mime';
dotenv.config();
import { fileURLToPath } from 'url';

// 获取当前文件的绝对路径
const __filename = fileURLToPath(import.meta.url);

// 获取当前文件所在的目录
const __dirname = path.join(fileURLToPath(import.meta.url), '..');

const port = process.env.PORT || 8080;

const api = axios.create({
    baseURL: 'https://api.coze.cn',
    headers: {
        Authorization: `Bearer ${process.env.COZE_API_TOKEN}`
    }
});

interface AdditionalMessage {
    role: string;
    content_type: string;
    content: string | { type: string, file_id?: string }[];
}

interface ChatRequestBody {
    bot_id: string | undefined;
    user_id: string | undefined;
    stream: boolean;
    auto_save_history: boolean;
    additional_messages: AdditionalMessage[];
}
http.createServer(async (req: http.IncomingMessage, res: http.ServerResponse) => { 
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const query = Object.fromEntries(url.searchParams.entries());
    switch (url.pathname) { 
        case '/file':
            if (req.method === 'POST') {
                const form = new formdata.IncomingForm();
                form.parse(req, async (err, fields, files) => {
                    if (err) {
                        res.statusCode = 500;
                        return res.end('Error parsing the file');
                    }
                    const file = Array.isArray(files.file) ? files.file[0] : (files.file ? files.file as formdata.File : undefined);
                    if (!file) {
                        res.statusCode = 400;
                        return res.end('No file uploaded');
                    }
                    const formData = new FormData();
                    const fileStream = createReadStream(file.filepath);
                    const chunks: Buffer[] = [];
                    for await (const chunk of fileStream) {
                        chunks.push(chunk);
                    }
                    const buffer = Buffer.concat(chunks);
                    const blob = new Blob([buffer]);
                    formData.append('file', blob, file.originalFilename || 'unknown_filename');

                    try {
                        const {data} = await api.post('v1/files/upload', formData);
                        res.statusCode = 200;
                        res.end(JSON.stringify(data))
                    } catch (error) {
                        res.statusCode = 500;
                        res.end('Error uploading the file');
                    }
                });
            } else {
                res.statusCode = 405;
                res.end('Method Not Allowed');
            }
            break;
        case '/chat':
            const multiModelMsg: { type: string; text?: string; file_id?: string }[] = []
            res.setHeader('Content-Type', 'text/event-stream');
            if (!query.prompt) {
                res.statusCode = 400;
                return res.end('prompt is required');
            }
            if (query.files) {
                const files = JSON.parse(query.files as string)
                multiModelMsg.push({
                    type: 'text',
                    text: query.prompt as string
                })
                files.forEach((item: string) => {
                    multiModelMsg.push({
                        type: 'file',
                        file_id: item as string
                    })
                })
            }
            const requestBody: ChatRequestBody = {
                bot_id: process.env.COZE_BOT_ID,
                user_id: process.env.COZE_USER_ID,
                stream: true,
                auto_save_history: true,
                additional_messages: [
                    {
                        role: "user",
                        content_type: query.files ? 'object_string' : 'text',
                        content: query.files ?  JSON.stringify(multiModelMsg) : query.prompt as string,
                    }
                ]
            };
            const { data } = await api.post<Stream>(`v3/chat?conversation_id=${query.chat_id}`, requestBody, { responseType: 'stream' });
            data.pipe(res);
            break;
        case '/create':
            const response = await api.post('v1/conversation/create')

            res.end(JSON.stringify(response.data));
            break;
        case '/cancel':
            if (query.chat_id && query.conversation_id) {
                let chat_id = query.chat_id;
                let conversation_id = query.conversation_id;
                const resp = await api.post(`v3/chat/cancel`, {
                    chat_id,
                    conversation_id
                })
                res.end(JSON.stringify(resp.data));
            } else {
                res.statusCode = 400;
                res.end("query is not completed or gived");
            }
            break;
        default:
            const myURL = new URL(req.url || '', `http://${req.headers.host}`); 
            const pathname = path.join(__dirname, myURL.pathname);
            if (existsSync(pathname)) { 
                const contentType = mime.getType(myURL.pathname.split('.')[1]) || 'application/octet-stream';
                res.writeHead(200, { "Content-Type": contentType });
                res.write(readFileSync(pathname), 'utf-8');
                res.end();
            }
            break;
    }

    
    
}).listen(port, ()=>{console.log(`Server is running on http://localhost:${port}`)});

