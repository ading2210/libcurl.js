/* REPLACE
url ?= ?SOCKFS\.websocketArgs\[['"]url['"]\];
*/
var parts = addr.split("/");
url = Module.websocket.url;
if (!url.endsWith("/")) url += "/";
url += parts[0] + ":" + port;
