import mongoose from "mongoose";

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