import {config} from "./config/index.js" 
import app from "./app.js"

app.listen(config.port, ()=>{
    return console.log(`app listening on http://localhost:${config.port}`)
})