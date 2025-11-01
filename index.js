const { Command } = require("commander")
const   http      = require('http')

const program = new Command()
program
    .requiredOption("-h, --host <address>", "Address to the server (required)")
    .requiredOption("-p, --port <number>",  "Port number to connect to (required)")
    .requiredOption("-c, --cache <string>", "Path to the directory with cached files")

program.parse(process.argv);
const options = program.opts();

const server = http.createServer((req, res) =>{
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Server is running!");
})

server.listen(parseInt(options.port), options.host)