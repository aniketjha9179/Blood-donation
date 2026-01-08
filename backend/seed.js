const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Hospital = require('./models/Hospital');
const Admin = require('./models/Admin');
const BloodRequest = require('./models/BloodRequest');
const bcrypt = require('bcryptjs');

dotenv.config();

connectDB();

const importData = async () => {
    try {
        await User.deleteMany();
        await Hospital.deleteMany();
        await Admin.deleteMany();
        await BloodRequest.deleteMany();

        console.log('Data Destroyed...');

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash('123456', salt);

        const admin = await Admin.create({
            username: 'admin',
            password: hashPassword
        });

        const hospital = await Hospital.create({
            name: 'City Hospital',
            address: '123 Main St',
            licenseNo: 'HOSP123',
            contact: '555-0100',
            email: 'hospital@city.com',
            password: hashPassword,
            isVerified: true
        });

        const user = await User.create({
            name: 'John Doe',
            mobile: '1234567890',
            bloodGroup: 'O+',
            password: hashPassword,
            location: 'Downtown',
            gender: 'Male',
            lastDonationDate: new Date('2023-01-01')
        });

        console.log('Data Imported!');
        console.log(`Admin Created: admin / 123456`);
        console.log(`Hospital Created: ${hospital.email} / 123456`);
        console.log(`User Created: ${user.mobile} / 123456`);

        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
