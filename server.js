import express from 'express';
import bcryptjs from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';

// import './database.js';

// create an instance of the express
const app = express();
const PORT = 5000;

dotenv.config();
// acceptance - any request coming from the frontend - accept it
// http://localhost:5173 - this is the frontend url
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));

// middleware - is just a function (in-built or customized) that has the capacity to intercept request and even responsex
app.use(express.json());

// routing system
// a few things to consider when creating a route
// HTTP METHOD - GET, POST, DELETE, PUT - CRUD
// url - http://locahost:5000/
// endpoint - 
// /hello
// /register
// /login
// /order
app.get('/hello', (request, response) => {
    response.send("You are welcome");
});

// users

// user schema - just ot indicate the data types we'll sending to the database
const UserSchema = new mongoose.Schema({
    full_name: String,
    email: String,
    password: String,
    position: String
});

const UserModel = mongoose.model("user", UserSchema);

// http://localhost:5000/create-product
// /create-product POST

// http://localhost:5000/register
app.post("/register", async (req, res) => {
    // expected
    // full name
    // email
    // password
    // postion

    // data submitted by user via this route can be extracted via req.body
    // immediately extracting the data from the req.body
    const body = req.body;
    console.log("request body", body);

    // validation check - confirm all submitted data
    const user_full_name = req.body.full_name;
    const user_email = req.body.email;
    const user_password = req.body.password;
    const user_position = req.body.position;

    if (user_full_name === "") {
        return res.json({
            message: "Full Name is required!"
        });
    }
    
    if (user_email === "") {
        return res.json({
            message: "Email is required!"
        });
    }

    if (user_password === "") {
        return res.json({
            message: "Password is required!"
        });
    }

    if (user_position === ""){
        return res.json({
            message: "Position is required!"
        });
    }
    
    // check to confirm if a user with this email already exist in the database
    const user_exist = await UserModel.find({ email: user_email });
    
    if (user_exist){
        return res.json({
            message: "User email already exist!"
        });
    }

    // encrypt the password
    // await helpt to indicate a syncrhonous - symmetrical
    // make sure to encrypt the password, then return the encrypted password, before moving to another line of code
    const salt = await bcryptjs.genSalt(10);
    const hash = await bcryptjs.hash(user_password, salt);

    // save to database
    // the .create saves the user's data to the database
    // we must add the specific data we defined in the schema
    const db_return = await UserModel.create({
        full_name: user_full_name,
        email: user_email,
        password: hash,
        position: user_position
    });

    return res.json({ data: db_return });
});

app.post("/login", async (req, res) => {
    // expected
    // email
    // password

    const user_email = req.body.email;
    const user_password = req.body.password;

    // validation check
    if (user_email === ""){
        return res.json({
            message: "Email is required"
        });
    }

    if (user_password === ""){
        return res.json({
            message: "Password is required"
        });
    }

    // fetch the user that match this email
    const user_from_db = await UserModel.find({ email: user_email });

    // user_from_db - will return the user object if the data exist in database. but returns a "null" if the data does not exist in the database.

    // the exclamation checks if the user_from_db returned "null" - meaning if it returned a null
    if (!user_from_db){
        return res.json({
            message: "User with this email does not exist in the database."
        });
    }
});

// create and save product data to database
// PRODUCT SCHEMA
// product name
// product price
// product description
// product image url
// user id - to indicate the user that created the product

const ProductSchema = new mongoose.Schema({
    product_name: String,
    product_price: String,
    product_description: String,
    product_image_url: String,
    user_id: String
});

const ProductModel = mongoose.model("product", ProductSchema);

app.post("/create-product", async (req, res) => {
    // req.body - to extract the data submitted by the user via this route
    const product_name = req.body.product_name;
    const product_price = req.body.product_price;
    const product_description = req.body.product_description;
    const product_image_url = req.body.product_image_url;
    const user_id = req.body.user_id;

    // validation check - confirm all submitted data
    if (product_name === ""){
        return res.json({
            message: "Product Name is required!"
        });
    }

    if (product_price === ""){
        return res.json({
            message: "Product Price is required!"
        });
    }

    if (product_description === ""){
        return res.json({
            message: "Product Description is required!"
        });
    }

    if (product_image_url === ""){
        return res.json({
            message: "Product Image URL is required!"
        });
    }

    if (user_id === ""){
        return res.json({
            message: "User ID is required!"
        });
    }

    // if all data are successfully validated, we can then save the data to the database
    // concept - synschronous and asynchronous
    const db_result = await ProductModel.create({
        product_name: product_name,
        product_price: product_price,
        product_description: product_description,
        product_image_url: product_image_url,
        user_id: user_id
    });

    return res.json({
        message: "Product Created Successfully",
        data: db_result
    });
});

// fetch-all-products - ProductModel.find() - to fetch all products from the database
// http://localhost:5000/fetch-all-products - GET
app.get("/fetch-all-products", async (req, res) => {
    const fetch_products = await ProductModel.find();

    // const materialized_products = fetch_products.map(function(product){
    //     return {
    //         product_name: product.product_name,
    //         product_price: product.product_price,
    //         product_description: product.product_description,
    //         product_image_url: product.product_image_url
    //     }
    // });

    return res.json({
        message: "Fetch All Products Route",
        data: fetch_products
    });
});

// fetch-single-product by id - ProductModel.findById() - to fetch a single product from the database, using the product id as the search parameter
app.get("/fetch-single-product/:product_id", async (req, res) => {
    // we are expecting the product id
    // parameters - http://localhost:5000/fetch-single-product/:product_id
    // http://localhost:5000/fetch-single-product/product_id

    const params = req.params;
    const product_id = params.product_id;

    const single_product = await ProductModel.findById(product_id);

    return res.json({
        message: "Fetch Single Product Route",
        data: single_product
    });
});


// update-product by id - ProductModel.findByIdAndUpdate() - to update a single product from the database, using the product id as the search parameter, and the new data to update the product with

// delete-product by id - ProductModel.findByIdAndDelete() - to delete a single product from the database, using the product id as the search parameter

app.get("/fetch-all-products", async (req, res) => {
    const all_products = await ProductModel.find();

    return res.json({
        message: "Fetch All Products Route",
        data: all_products
    })
});

app.post("/fetch-single-product", async (req, res) => {
    const product_id = req.body.product_id;

    const single_product = await ProductModel.findById(product_id);

    return res.json({
        message: "Fetch Single Product Route",
        data: single_product
    });
});

const MONGODB_CONNECTION_URI = process.env.MONGODB_CONNECTION_URI ?? "mongodb://";

async function main(){
    await mongoose.connect(MONGODB_CONNECTION_URI);
    console.log("Database Connection Established Successfully");

    // the reason why the app.listen is moved inside of the mongoose.connect callback, is to make sure the database connects successfully first, before our express app starts listening for request from users.
    app.listen(PORT, () => {
        console.log(`Server is listening on PORT ${PORT}`);
    });
}

main();