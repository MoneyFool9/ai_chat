import CryptoJS from "crypto-js";

let httpUrl = new URL("https://spark-api.xf-yun.com/v4.0/chat");
let modelDomain;

const APPID = "02c0ef95";
const API_SECRET = "OTAwZDg2NDYzNjJhMGRjMTZkNGZkNmRi";
const API_KEY = "632b6193dfd9019fba711c04ddfd4524";

export function getWebsocketUrl() {
	switch (httpUrl.pathname) {
		case "/v1.1/chat":
			modelDomain = "lite";
			break;
		case "/v2.1/chat":
			modelDomain = "generalv2";
			break;
		case "/v3.1/chat":
			modelDomain = "generalv3";
			break;
		case "/v3.5/chat":
			modelDomain = "generalv3.5";
			break;
		case "/v4.0/chat":
			modelDomain = "4.0Ultra";
			break;
	}

	return new Promise((resolve, reject) => {
		var apiKey = API_KEY;
		var apiSecret = API_SECRET;

		var url = "wss://" + httpUrl.host + httpUrl.pathname;

		var host = location.host;
		var date = new Date().toGMTString();
		var algorithm = "hmac-sha256";
		var headers = "host date request-line";
		var signatureOrigin = `host: ${host}\ndate: ${date}\nGET ${httpUrl.pathname} HTTP/1.1`;
		var signatureSha = CryptoJS.HmacSHA256(signatureOrigin, apiSecret);
		var signature = CryptoJS.enc.Base64.stringify(signatureSha);
		var authorizationOrigin = `api_key="${apiKey}", algorithm="${algorithm}", headers="${headers}", signature="${signature}"`;
		var authorization = btoa(authorizationOrigin);
		url = `${url}?authorization=${authorization}&date=${date}&host=${host}`;
		resolve(url);
	});
}
