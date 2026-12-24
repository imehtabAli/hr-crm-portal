const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get("/api/health", (req, res) => {
    res.json({status: "OK", message: "HR CRM Backend is running"
    });
})

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/consultancies', require('./routes/consultancyRoutes'));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/consultancies', require('./routes/consultancyRoutes'));
app.use('/api/candidates', require('./routes/candidateRoutes'));
app.use('/api/clients', require('./routes/clientRoutes'));
app.use('/api/companies', require('./routes/companyRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));

const PORT = process.env.port || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`)); 