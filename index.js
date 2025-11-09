import { Command } from "commander";
import http from "http";
import fs from "fs";
import path from "path";
import superagent from "superagent"

const program = new Command()
program
    .requiredOption("-h, --host <address>", "Address to the server (required)")
    .requiredOption("-p, --port <number>",  "Port number to connect to (required)")
    .requiredOption("-c, --cache <string>", "Path to the directory with cached files")

program.parse(process.argv);
const options = program.opts();

const cacheFolder = options.cache

try {
    await fs.promises.access(cacheFolder);
} catch {
    console.log(`There is no path to ${cacheFolder}`);
    process.exit(1);
}

const server = http.createServer(async (req, res) =>{
    
    const method = req.method
    const url_split = req.url.split('/')
    const code = url_split[url_split.length - 1]

    if(!Number.isInteger(parseInt(code)))
    {
        res.writeHead(404, {"Content-Type":"text/plain"})
        res.end(`Incorrect code: "${code}"`)
        return;
    }
    
    const filename = path.join(cacheFolder,`/${code}.jpg`);

    switch(method) {
        
        case "GET":
            if(fs.existsSync(filename)) {
                console.log(`Accessing to the ${filename}`)
                const picture = await fs.promises.readFile(filename)
                res.writeHead(200, {"Content-Type": "image/jpeg"})
                res.end(picture)
            } else {

                try {
                    let url = `https://http.cat/${code}`
                    const response = await superagent.get(url).responseType('blob');

                    await fs.promises.writeFile(filename, response.body);

                    res.writeHead(200, { "Content-Type": "image/jpeg" });
                    res.end(response.body);
                } catch(err) {
                    console.error(err);

                    res.writeHead(404, { "Content-Type": "text/plain" });
                    res.end("Not Found");
                }
            }
            break;
        
        case "PUT":
            let chunks = []

            req.on('data', chunk => chunks.push(chunk))
            req.on('end', async () => {
            let picture = Buffer.concat(chunks)
            
            await fs.promises.writeFile(filename, picture);

            res.writeHead(201, {"Content-Type": "text/plain"});
            res.end("Created");
            }) 
            break;

        
        case "DELETE":
            if(fs.existsSync(filename)) {
                console.log(`File ${filename} was successfully deleted`)
                await fs.promises.unlink(filename)
                res.writeHead(200, {"Content-Type": "image/jpeg"})
                res.end("OK")
            } else {
                res.writeHead(404, {"Content-Type": "image/jpeg"})
                res.end("Not Found")
            }
            break;
        
        default:
            res.writeHead(405, {"Content-type": "text/plain"})
            res.end("Method not allowed")
            break;
    }   
})

server.listen(parseInt(options.port), options.host)