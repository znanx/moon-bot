const { Function: Func } = require('@spacemoonx/wabot')
const http = require('http')
const express = require('express')
const app = express()
const PORT = process.env.PORT || 8080

const server = async () => {
   app.get('/', async (req, res) => {
      res.status(200).json({
         status: true,
         data: {
            uptime: Func.toTime(process.uptime() * 1000),
            timestamp: new Date().toISOString()
         }
      })
   })
   const index = http.createServer(app)
   index.listen(PORT, () => console.log(`Server is running -- ${PORT}`))
}
server().catch(err => {
   console.error(`Server failed to start: ${err.message}`)
   process.exit(1)
})
