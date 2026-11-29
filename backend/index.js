const express = require('express');
const cors = require('cors');
const {
    randomInt,
    randomBytes,
    scryptSync,
     timingSafeEqual
} = require('crypto');

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin:['http://localhost:5173'],
    credentials: true
}));
app.use(express.json());

// firebase admin SDK
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
    credential: cert(serviceAccount)
});

const firebaseAuth = getAuth();


const logger = (req,res,next) => {
    console.log('inside the logger middleware');
    next();
}

// Firebase Token Verification Middleware
const verifyFirebaseToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).send({
                message: "Unauthorized access"
            });
        }

        const token = authHeader.split(" ")[1];

        const decodedToken = await firebaseAuth.verifyIdToken(token);

        req.user = decodedToken;

        next();

    } catch (error) {
        console.error("Firebase Authentication Error:", error.message);

        return res.status(401).send({
            message: "Invalid or expired token"
        });
    }
};

// MongoDB Connection
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@project.bl7auak.mongodb.net/`;

const client = new MongoClient(uri, {
    serverApi:{
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function connectToMongoDB() {
   try{

     await client.connect();

    // Database collections
     const database = client.db('unityPay_DB');
     const usersCollection = database.collection('users');
     const accountsCollection = database.collection('accounts');
     const walletsCollection = database.collection('wallets');
     const transactionsCollection = database.collection('transactions');
     const  depositsCollection = database.collection('deposits');
     const installmentsCollection = database.collection('installments');
     const beneficiariesCollection = database.collection('beneficiaries');
     const remindersCollection = database.collection('reminders');
     const adminNotificationReadsCollection = database.collection('adminNotificationReads');

     // Admin Authorization Middleware
    const verifyAdmin = async (req, res, next) => {
    try {
        const adminUser = await usersCollection.findOne({
            firebaseUid: req.user.uid
        });

        if (!adminUser || adminUser.role !== "admin") {
            return res.status(403).send({
                message: "Access denied. Admin only."
            });
        }

        req.adminUser = adminUser;
        next();

    } catch (error) {
        console.error("Admin Verification Error:", error);

        res.status(500).send({
            message: "Failed to verify admin access"
        });
    }
};


      // Create indexes
        await Promise.all([
            usersCollection.createIndex(
                { firebaseUid: 1 },
                { unique: true, name: 'unique_firebase_uid' }
            ),

            usersCollection.createIndex(
                { accountId: 1 },
                { unique: true, sparse: true, name: 'unique_user_account' }
            ),

            accountsCollection.createIndex(
                { accountNumber: 1 },
                { unique: true, name: 'unique_account_number' }
            ),

            accountsCollection.createIndex(
                { linkedUserId: 1 },
                { unique: true, sparse: true, name: 'unique_linked_user' }
            ),

            walletsCollection.createIndex(
                { userId: 1 },
                { unique: true, name: 'unique_wallet_user' }
            ),

            beneficiariesCollection.createIndex(
                { userId: 1, accountNo: 1, provider: 1 },
                { unique: true, name: 'unique_user_beneficiary' }
            ),

            transactionsCollection.createIndex(
                { accountId: 1, createdAt: -1 },
                { name: 'account_transaction_history' }
            ),

            depositsCollection.createIndex(
                { accountId: 1, createdAt: -1 },
                { name: 'account_deposit_history' }
            ),

            remindersCollection.createIndex(
                { userId: 1, dateKey: 1 },
                { name: 'user_reminders_by_date' }
            ),
            accountsCollection.createIndex(
                { nidNumber: 1 },
                { unique: true, sparse: true }
            ),
            transactionsCollection.createIndex(
                { senderAccountId: 1, createdAt: -1 },
                { name: 'sender_transaction_history' }
            ),

            transactionsCollection.createIndex(
                { receiverAccountId: 1, createdAt: -1 },
                { name: 'receiver_transaction_history' }
            ),

            transactionsCollection.createIndex(
                { transferId: 1 },
                { unique: true, name: 'unique_transfer_id' }
            )
        ]);


    console.log('Successfully connected to MongoDB!')

   

    // Protected Route - Get Logged-in User Information
    
        app.get('/protected', verifyFirebaseToken, async (req, res) => {
            try {
                const firebaseUid = req.user.uid;

                const userData = await usersCollection.findOne(
            { firebaseUid },
            {
                projection: {
                    transactionPinHash: 0,
                    transactionPinSalt: 0,
                    nidNumber: 0,
                    dateOfBirth: 0
                }
            }
        );

        if (!userData) {
            return res.status(404).send({
                message: "User not found."
            });
        }

        // Find linked bank account if available
        let bankAccount = null;

        if (userData.accountId) {
            bankAccount = await accountsCollection.findOne(
                {
                    _id: userData.accountId,
                    linkedUserId: firebaseUid
                },
                {
                    projection: {
                        email: 0,
                        nidNumber: 0
                    }
                }
            );
        }

        // Find wallet if available
        const wallet = await walletsCollection.findOne(
            { userId: firebaseUid },
            {
                projection: {
                    userId: 0
                }
            }
        );

        res.status(200).send({
            message: "User profile fetched successfully.",
            user: {
                uid: firebaseUid,
                name: userData.name,
                email: userData.email || null,
                phoneNumber: userData.phoneNumber || null,
                role: userData.role,
                status: userData.status,
                bankAccount,
                wallet
            }
        });

    } catch (error) {
        console.error("Protected Route Error:", error);

        res.status(500).send({
            message: "Failed to get user information."
        });
    }
});



    // Verify Bank Account Before Registration
    app.post('/verify-bank-account', async (req, res) => {
        try {
            const {
            accountNumber,
            email,
            nidNumber
        } = req.body;

        if (!accountNumber || !email || !nidNumber) {
            return res.status(400).send({
                message: "All fields are required."
            });
        }

        const account = await accountsCollection.findOne({
            accountNumber: String(accountNumber).trim(),
            email: String(email).trim().toLowerCase(),
            nidNumber: String(nidNumber).trim(),
            status: "active",
            linkedUserId: { $exists: false }
        });

        if (!account) {
            return res.status(400).send({
                message: "Bank account verification failed. Please check your information."
            });
        }

        res.status(200).send({
            message: "Bank account verified successfully."
        });

    } catch (error) {
        console.error("Bank Account Verification Error:", error);

        res.status(500).send({
            message: "Failed to verify bank account."
        });
    }
});


    // User Registration API

   app.post('/users', verifyFirebaseToken, async (req, res) => {
      let session;

    try {
        const {
            name,
            accountNumber,
            nidNumber,
            transactionPin
        } = req.body;

        // Validate name
        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).send({
                message: "Name is required."
            });
        }

        // Validate account number
        if (!/^\d{12}$/.test(String(accountNumber || ""))) {
            return res.status(400).send({
                message: "Invalid bank account number."
            });
        }

        // Validate NID
        if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(String(nidNumber || ""))) {
            return res.status(400).send({
                message: "Invalid NID number."
            });
        }

        // Validate transaction PIN
        if (!/^\d{4}$/.test(String(transactionPin || ""))) {
            return res.status(400).send({
                message: "Transaction PIN must be exactly 4 digits."
            });
        }

        // Get Firebase user information
        const firebaseUid = req.user.uid;
        const email = String(req.user.email || "").trim().toLowerCase();

        if (!email) {
            return res.status(400).send({
                message: "Firebase email not found."
            });
        }

        // Check existing Firebase UID
        const existingUser = await usersCollection.findOne({
            firebaseUid
        });

        if (existingUser) {
            return res.status(409).send({
                message: "User already registered."
            });
        }

        // Check existing email
        const existingEmail = await usersCollection.findOne({
            email
        });

        if (existingEmail) {
            return res.status(409).send({
                message: "This email is already registered."
            });
        }

        // Hash transaction PIN
        const pinSalt = randomBytes(16).toString("hex");

        const pinHash = scryptSync(
            transactionPin,
            pinSalt,
            64
        ).toString("hex");

        // Start MongoDB session
        session = client.startSession();

        let insertedUserId;

        await session.withTransaction(async () => {

            // Find matching bank account
            const account = await accountsCollection.findOne({
                accountNumber: String(accountNumber).trim(),
                email,
                nidNumber: String(nidNumber).trim(),
                status: "active",
                linkedUserId: { $exists: false }
            }, { session });

            if (!account) {
                const error = new Error(
                    "Bank account verification failed."
                );
                error.statusCode = 400;
                throw error;
            }

            // Create user document
            const userData = {
                firebaseUid,
                name: name.trim(),
                email,
                role: "user",
                status: "active",

                accountId: account._id,
                accountNumber: account.accountNumber,

                transactionPinHash: pinHash,
                transactionPinSalt: pinSalt,

                createdAt: new Date(),
                updatedAt: new Date()
            };

            const userResult = await usersCollection.insertOne(
                userData,
                { session }
            );

            insertedUserId = userResult.insertedId;

            // Link bank account with Firebase UID
            const linkResult = await accountsCollection.updateOne(
                {
                    _id: account._id,
                    status: "active",
                    linkedUserId: { $exists: false }
                },
                {
                    $set: {
                        linkedUserId: firebaseUid,
                        linkedAt: new Date(),
                        updatedAt: new Date()
                    }
                },
                { session }
            );

            if (linkResult.modifiedCount !== 1) {
                const error = new Error(
                    "Bank account is already linked."
                );
                error.statusCode = 409;
                throw error;
            }
        });

        // Registration successful
        res.status(201).send({
            message: "User registered and bank account linked successfully.",
            userId: insertedUserId,
            role: "user"
        });

    } catch (error) {
        console.error("User Registration Error:", error);

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(409).send({
                message: "User or bank account already exists."
            });
        }

        res.status(error.statusCode || 500).send({
            message: error.statusCode
                ? error.message
                : "Failed to register user."
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
});




// Admin: Get All Registered Users
app.get('/admin/users',
    verifyFirebaseToken,
    verifyAdmin,
    async (req, res) => {
        try {
            const users = await usersCollection
                .find(
                    { role: "user" },
                    {
                        projection: {
                            firebaseUid: 0
                        }
                    }
                )
                .sort({ createdAt: -1 })
                .toArray();

            const formattedUsers = users.map((user) => ({
                _id: user._id,
                name: user.name,
                email: user.email,
                accountId: user.accountId || "Not assigned",
                createdAt: user.createdAt,
                status: user.status || "active"
            }));

            res.status(200).send({
                message: "Users fetched successfully",
                totalUsers: formattedUsers.length,
                users: formattedUsers
            });

        } catch (error) {
            console.error("Fetch Users Error:", error);

            res.status(500).send({
                message: "Failed to fetch users"
            });
        }
    }
);



// Admin: Update User Status
    app.patch('/admin/users/:id/status',
        verifyFirebaseToken,
        verifyAdmin,
        async (req, res) => {
            try {
      const { id } = req.params;
      const { status } = req.body;

      // Validate MongoDB ID
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({
          message: "Invalid user ID"
        });
      }

      // Validate status
      if (!["active", "suspended"].includes(status)) {
        return res.status(400).send({
          message: "Invalid status"
        });
      }

      const result = await usersCollection.updateOne(
        {
          _id: new ObjectId(id),
          role: "user"
        },
        {
          $set: {
            status,
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).send({
          message: "User not found"
        });
      }

      res.status(200).send({
        message: `User ${status} successfully`,
        status
      });

    } catch (error) {
      console.error("Update User Status Error:", error);

      res.status(500).send({
        message: "Failed to update user status"
      });
    }
  }
);



    // Admin: Create Bank Account

     app.post('/admin/accounts',
    verifyFirebaseToken,
    verifyAdmin,
    async (req, res) => {
        try {
            const {
                accountHolderName,
                email,
                accountType,
                nidNumber
            } = req.body;

            // Validate account holder name
            if (
                !accountHolderName ||
                typeof accountHolderName !== 'string' ||
                !accountHolderName.trim()
            ) {
                return res.status(400).send({
                    message: "Account holder name is required"
                });
            }

            // Validate email
            if (!email || typeof email !== 'string') {
                return res.status(400).send({
                    message: "Email is required"
                });
            }

            // Validate account type
            if (!["savings", "current"].includes(accountType)) {
                return res.status(400).send({
                    message: "Invalid account type"
                });
            }

            // Validate NID number
            const cleanNid = String(nidNumber || "").trim();

            if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(cleanNid)) {
                return res.status(400).send({
                    message: "NID must contain 10, 13 or 17 digits."
                });
            }

            // Check duplicate NID
            const existingNid = await accountsCollection.findOne({
                nidNumber: cleanNid
            });

            if (existingNid) {
                return res.status(409).send({
                    message: "An account already exists with this NID."
                });
            }

            // Generate unique 12-digit account number
            let accountNumber;
            let existingAccount;

            do {
                accountNumber = String(
                    randomInt(100000000000, 1000000000000)
                );

                existingAccount = await accountsCollection.findOne({
                    accountNumber
                });

            } while (existingAccount);

            // Create account document
            const accountData = {
                accountNumber,
                accountHolderName: accountHolderName.trim(),
                email: email.trim().toLowerCase(),
                nidNumber: cleanNid,
                accountType,
                balance: 0,
                status: "active",
                createdAt: new Date(),
                updatedAt: new Date()
            };

            const result = await accountsCollection.insertOne(accountData);

            res.status(201).send({
                message: "Bank account created successfully",
                accountId: result.insertedId,
                accountNumber
            });

        } catch (error) {
            console.error("Bank Account Creation Error:", error);

            res.status(500).send({
                message: "Failed to create bank account"
            });
        }
    }
);


    // Admin: Update Account Status

     app.patch('/admin/accounts/:id/status',
            verifyFirebaseToken,
            verifyAdmin,
            async (req, res) => {
                try {
                    const { id } = req.params;
                    const { status } = req.body;

            if (!ObjectId.isValid(id)) {
                return res.status(400).send({
                    message: "Invalid account ID"
                });
            }

            if (!["active", "suspended"].includes(status)) {
                return res.status(400).send({
                    message: "Invalid account status"
                });
            }

            const result = await accountsCollection.updateOne(
                { _id: new ObjectId(id) },
                {
                    $set: {
                        status,
                        updatedAt: new Date()
                    }
                }
            );

            if (result.matchedCount === 0) {
                return res.status(404).send({
                    message: "Bank account not found"
                });
            }

            res.status(200).send({
                message: `Bank account ${status} successfully`,
                status
            });

        } catch (error) {
            console.error("Update Account Status Error:", error);

            res.status(500).send({
                message: "Failed to update account status"
            });
        }
    }
);



    // Admin: Get All Bank Accounts
    app.get('/admin/accounts',
    verifyFirebaseToken,
    verifyAdmin,
    async (req, res) => {
        try {
        const accounts = await accountsCollection
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        res.status(200).send({
            message: "Bank accounts fetched successfully",
            totalAccounts: accounts.length,
            accounts
        });

        } catch (error) {
        console.error("Fetch Bank Accounts Error:", error);

        res.status(500).send({
            message: "Failed to fetch bank accounts"
        });
        }
    }
    );


    // Admin: Get All Transactions
    app.get( '/admin/transactions',
        verifyFirebaseToken,
        verifyAdmin,
        async (req, res) => {
            try {
                const transactions = await transactionsCollection
                    .find({})
                    .sort({ createdAt: -1 })
                    .toArray();

                res.status(200).send({
                    message: "Transactions fetched successfully",
                    totalTransactions: transactions.length,
                    transactions
                });

            } catch (error) {
                console.error("Fetch Transactions Error:", error);

                res.status(500).send({
                    message: "Failed to fetch transactions"
                });
            }
        }
    );




    // Bank-to-Bank Transfer API

    app.post('/bank-transfer', verifyFirebaseToken, async (req, res) => {

        const session = client.startSession();

        try {
        const {
            receiverAccountNumber,
            amount,
            transactionPin,
            description
        } = req.body;

        const firebaseUid = req.user.uid;

        // 1. Validate receiver account number
        const receiverNumber = String(
            receiverAccountNumber || ""
        ).trim();

        if (!/^\d{12}$/.test(receiverNumber)) {
            return res.status(400).send({
                message: "Invalid receiver account number."
            });
        }

        // 2. Validate amount
        const transferAmount = Number(amount);

        if (
            !Number.isFinite(transferAmount) ||
            transferAmount <= 0 ||
            Math.abs(
                transferAmount * 100 -
                Math.round(transferAmount * 100)
            ) > 0.000001
        ) {
            return res.status(400).send({
                message: "Enter a valid amount with maximum 2 decimal places."
            });
        }

        // 3. Validate transaction PIN
        if (!/^\d{4}$/.test(String(transactionPin || ""))) {
            return res.status(400).send({
                message: "Transaction PIN must be exactly 4 digits."
            });
        }

        // 4. Find sender
        const sender = await usersCollection.findOne({
            firebaseUid,
            role: "user",
            status: "active"
        });

        if (!sender) {
            return res.status(403).send({
                message: "Your customer account is not active or registered."
            });
        }

        // 5. Verify sender Transaction PIN
        if (
            !sender.transactionPinHash ||
            !sender.transactionPinSalt ||
            !/^[a-f0-9]{128}$/i.test(sender.transactionPinHash)
        ) {
            return res.status(400).send({
                message: "Transaction PIN is not configured correctly."
            });
        }

        const enteredPinHash = scryptSync(
            transactionPin,
            sender.transactionPinSalt,
            64
        );

        const savedPinHash = Buffer.from(
            sender.transactionPinHash,
            "hex"
        );

        if (
            enteredPinHash.length !== savedPinHash.length ||
            !timingSafeEqual(enteredPinHash, savedPinHash)
        ) {
            return res.status(401).send({
                message: "Incorrect transaction PIN."
            });
        }

        // 6. Find sender bank account
        const senderAccount = await accountsCollection.findOne({
            _id: sender.accountId,
            linkedUserId: firebaseUid,
            status: "active"
        });

        if (!senderAccount) {
            return res.status(404).send({
                message: "Your active bank account was not found."
            });
        }

        // 7. Find receiver bank account
        const receiverAccount = await accountsCollection.findOne({
            accountNumber: receiverNumber,
            status: "active"
        });

        if (!receiverAccount) {
            return res.status(404).send({
                message: "Receiver bank account not found or inactive."
            });
        }

        // 8. Prevent sending money to own account
        if (
            senderAccount._id.toString() ===
            receiverAccount._id.toString()
        ) {
            return res.status(400).send({
                message: "You cannot transfer money to your own account."
            });
        }

        // 9. Check receiver account owner's status if registered
        if (receiverAccount.linkedUserId) {
            const receiverUser = await usersCollection.findOne({
                firebaseUid: receiverAccount.linkedUserId,
                role: "user",
                status: "active"
            });

            if (!receiverUser) {
                return res.status(403).send({
                    message: "Receiver account owner is not active."
                });
            }
        }

        // 10. Check sender balance
        if (
            !Number.isFinite(Number(senderAccount.balance)) ||
            Number(senderAccount.balance) < transferAmount
        ) {
            return res.status(400).send({
                message: "Insufficient balance."
            });
        }

        // 11. Prepare transaction data
        const transferId = randomBytes(12).toString("hex");
        const now = new Date();

        const cleanDescription =
            typeof description === "string"
                ? description.trim().slice(0, 150)
                : "";

        let transactionId;

        // 12. Atomic balance update
        await session.withTransaction(async () => {

            // Debit sender account
            const debitResult = await accountsCollection.updateOne(
                {
                    _id: senderAccount._id,
                    linkedUserId: firebaseUid,
                    status: "active",
                    balance: { $gte: transferAmount }
                },
                {
                    $inc: {
                        balance: -transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (debitResult.modifiedCount !== 1) {
                const error = new Error(
                    "Insufficient balance or sender account is unavailable."
                );
                error.statusCode = 400;
                throw error;
            }

            // Credit receiver account
            const creditResult = await accountsCollection.updateOne(
                {
                    _id: receiverAccount._id,
                    status: "active"
                },
                {
                    $inc: {
                        balance: transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (creditResult.modifiedCount !== 1) {
                const error = new Error(
                    "Receiver account could not be credited."
                );
                error.statusCode = 400;
                throw error;
            }

            // Save transaction record
            const transactionData = {
                transferId,

                senderUserId: firebaseUid,
                senderAccountId: senderAccount._id,
                senderAccountNumber: senderAccount.accountNumber,
                senderName: sender.name,

                receiverAccountId: receiverAccount._id,
                receiverAccountNumber: receiverAccount.accountNumber,
                receiverName: receiverAccount.accountHolderName,

                type: "bank_transfer",
                amount: transferAmount,
                description: cleanDescription,

                status: "completed",
                createdAt: now,
                updatedAt: now
            };

            const transactionResult =
                await transactionsCollection.insertOne(
                    transactionData,
                    { session }
                );

            transactionId = transactionResult.insertedId;
        });

        // 13. Success response
        res.status(200).send({
            message: "Money transferred successfully.",

            transaction: {
                _id: transactionId,
                transferId,
                type: "bank_transfer",
                amount: transferAmount,
                senderAccountNumber: senderAccount.accountNumber,
                receiverAccountNumber: receiverAccount.accountNumber,
                receiverName: receiverAccount.accountHolderName,
                status: "completed",
                createdAt: now
            }
        });

    } catch (error) {

        console.error("Bank Transfer Error:", error);

        if (error.code === 11000) {
            return res.status(409).send({
                message: "Duplicate transaction detected."
            });
        }

        res.status(error.statusCode || 500).send({
            message: error.statusCode
                ? error.message
                : "Failed to process bank transfer."
        });

    } finally {
        await session.endSession();
    }
});


// Bank-to-Wallet Transfer API

     app.post('/bank-to-wallet-transfer', verifyFirebaseToken, async (req, res) => {
         const session = client.startSession();

           try {
              const {
                receiverPhoneNumber,
                amount,
                transactionPin,
                description
            } = req.body;

            const firebaseUid = req.user.uid;

        // 1. Normalize and validate receiver phone number
        let receiverPhone = String(receiverPhoneNumber || "")
            .trim()
            .replace(/[\s-]/g, "");

        // Convert Bangladesh local number to Firebase E.164 format
        if (/^01[3-9]\d{8}$/.test(receiverPhone)) {
            receiverPhone = "+880" + receiverPhone.slice(1);
        } else if (/^8801[3-9]\d{8}$/.test(receiverPhone)) {
            receiverPhone = "+" + receiverPhone;
        }

        if (!/^\+8801[3-9]\d{8}$/.test(receiverPhone)) {
            return res.status(400).send({
                message: "Enter a valid Bangladesh wallet phone number."
            });
        }

        // 2. Validate amount
        const transferAmount = Number(amount);

        if (
            !Number.isFinite(transferAmount) ||
            transferAmount <= 0 ||
            Math.abs(
                transferAmount * 100 -
                Math.round(transferAmount * 100)
            ) > 0.000001
        ) {
            return res.status(400).send({
                message: "Enter a valid amount with maximum 2 decimal places."
            });
        }

        // 3. Validate transaction PIN
        if (!/^\d{4}$/.test(String(transactionPin || ""))) {
            return res.status(400).send({
                message: "Transaction PIN must be exactly 4 digits."
            });
        }

        // 4. Find sender
        const sender = await usersCollection.findOne({
            firebaseUid,
            role: "user",
            status: "active"
        });

        if (!sender) {
            return res.status(403).send({
                message: "Your customer account is not active or registered."
            });
        }

        // 5. Verify transaction PIN
        if (
            !sender.transactionPinHash ||
            !sender.transactionPinSalt ||
            !/^[a-f0-9]{128}$/i.test(sender.transactionPinHash)
        ) {
            return res.status(400).send({
                message: "Transaction PIN is not configured correctly."
            });
        }

        const enteredPinHash = scryptSync(
            transactionPin,
            sender.transactionPinSalt,
            64
        );

        const savedPinHash = Buffer.from(
            sender.transactionPinHash,
            "hex"
        );

        if (
            enteredPinHash.length !== savedPinHash.length ||
            !timingSafeEqual(enteredPinHash, savedPinHash)
        ) {
            return res.status(401).send({
                message: "Incorrect transaction PIN."
            });
        }

        // 6. Find sender bank account
        const senderAccount = await accountsCollection.findOne({
            _id: sender.accountId,
            linkedUserId: firebaseUid,
            status: "active"
        });

        if (!senderAccount) {
            return res.status(404).send({
                message: "Your active bank account was not found."
            });
        }

        // 7. Find receiver wallet
        const receiverWallet = await walletsCollection.findOne({
            phoneNumber: receiverPhone,
            status: "active"
        });

        if (!receiverWallet) {
            return res.status(404).send({
                message: "Active UnityPay wallet not found."
            });
        }

        // 8. Prevent transfer to own wallet
        if (receiverWallet.userId === firebaseUid) {
            return res.status(400).send({
                message: "You cannot transfer money to your own wallet."
            });
        }

        // 9. Verify receiver account status
        const receiverUser = await usersCollection.findOne({
            firebaseUid: receiverWallet.userId,
            role: "user",
            status: "active"
        });

        if (!receiverUser) {
            return res.status(403).send({
                message: "Receiver account is not active."
            });
        }

        // 10. Check sender bank balance
        if (
            !Number.isFinite(Number(senderAccount.balance)) ||
            Number(senderAccount.balance) < transferAmount
        ) {
            return res.status(400).send({
                message: "Insufficient bank balance."
            });
        }

        // 11. Prepare transaction data
        const transferId = randomBytes(12).toString("hex");
        const now = new Date();

        const cleanDescription =
            typeof description === "string"
                ? description.trim().slice(0, 150)
                : "";

        let transactionId;

        // 12. Atomic balance update
        await session.withTransaction(async () => {

            // Debit sender bank account
            const debitResult = await accountsCollection.updateOne(
                {
                    _id: senderAccount._id,
                    linkedUserId: firebaseUid,
                    status: "active",
                    balance: { $gte: transferAmount }
                },
                {
                    $inc: {
                        balance: -transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (debitResult.modifiedCount !== 1) {
                const error = new Error(
                    "Insufficient balance or sender account is unavailable."
                );
                error.statusCode = 400;
                throw error;
            }

            // Credit receiver wallet
            const creditResult = await walletsCollection.updateOne(
                {
                    _id: receiverWallet._id,
                    userId: receiverWallet.userId,
                    status: "active"
                },
                {
                    $inc: {
                        balance: transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (creditResult.modifiedCount !== 1) {
                const error = new Error(
                    "Receiver wallet could not be credited."
                );
                error.statusCode = 400;
                throw error;
            }

            // Save transaction record
            const transactionData = {
                transferId,

                senderUserId: firebaseUid,
                senderAccountId: senderAccount._id,
                senderAccountNumber: senderAccount.accountNumber,
                senderName: sender.name,

                receiverWalletId: receiverWallet._id,
                receiverWalletUserId: receiverWallet.userId,
                receiverPhoneNumber: receiverWallet.phoneNumber,
                receiverName: receiverWallet.name,

                type: "bank_to_wallet",
                amount: transferAmount,
                description: cleanDescription,

                status: "completed",
                createdAt: now,
                updatedAt: now
            };

            const transactionResult =
                await transactionsCollection.insertOne(
                    transactionData,
                    { session }
                );

            transactionId = transactionResult.insertedId;
        });

        // 13. Success response
        res.status(200).send({
            message: "Money transferred to wallet successfully.",
            transaction: {
                _id: transactionId,
                transferId,
                type: "bank_to_wallet",
                amount: transferAmount,
                senderAccountNumber: senderAccount.accountNumber,
                receiverPhoneNumber: receiverWallet.phoneNumber,
                receiverName: receiverWallet.name,
                status: "completed",
                createdAt: now
            }
        });

    } catch (error) {
        console.error("Bank-to-Wallet Transfer Error:", error);

        if (error.code === 11000) {
            return res.status(409).send({
                message: "Duplicate transaction detected."
            });
        }

        res.status(error.statusCode || 500).send({
            message: error.statusCode
                ? error.message
                : "Failed to process bank-to-wallet transfer."
        });

    } finally {
        await session.endSession();
    }
});


      // Wallet-to-Bank Transfer API


        app.post('/wallet-to-bank-transfer', verifyFirebaseToken, async (req, res) => {
            const session = client.startSession();

            try {
                const {
                    receiverAccountNumber,
                    amount,
                    transactionPin,
                    description
                } = req.body;

        const firebaseUid = req.user.uid;

        // 1. Validate receiver bank account number
        const accountNumber = String(receiverAccountNumber || "").trim();

        if (!/^\d{12}$/.test(accountNumber)) {
            return res.status(400).send({
                message: "Enter a valid 12-digit bank account number."
            });
        }

        // 2. Validate amount
        const transferAmount = Number(amount);

        if (
            !Number.isFinite(transferAmount) ||
            transferAmount <= 0 ||
            Math.abs(
                transferAmount * 100 -
                Math.round(transferAmount * 100)
            ) > 0.000001
        ) {
            return res.status(400).send({
                message: "Enter a valid amount with maximum 2 decimal places."
            });
        }

        // 3. Validate transaction PIN
        if (!/^\d{4}$/.test(String(transactionPin || ""))) {
            return res.status(400).send({
                message: "Transaction PIN must be exactly 4 digits."
            });
        }

        // 4. Find sender user
        const sender = await usersCollection.findOne({
            firebaseUid,
            role: "user",
            status: "active"
        });

        if (!sender) {
            return res.status(403).send({
                message: "Your customer account is not active or registered."
            });
        }

        // 5. Verify transaction PIN
        if (
            !sender.transactionPinHash ||
            !sender.transactionPinSalt ||
            !/^[a-f0-9]{128}$/i.test(sender.transactionPinHash)
        ) {
            return res.status(400).send({
                message: "Transaction PIN is not configured correctly."
            });
        }

        const enteredPinHash = scryptSync(
            transactionPin,
            sender.transactionPinSalt,
            64
        );

        const savedPinHash = Buffer.from(
            sender.transactionPinHash,
            "hex"
        );

        if (
            enteredPinHash.length !== savedPinHash.length ||
            !timingSafeEqual(enteredPinHash, savedPinHash)
        ) {
            return res.status(401).send({
                message: "Incorrect transaction PIN."
            });
        }

        // 6. Find sender wallet
        const senderWallet = await walletsCollection.findOne({
            userId: firebaseUid,
            status: "active"
        });

        if (!senderWallet) {
            return res.status(404).send({
                message: "Your active wallet was not found."
            });
        }

        // 7. Find receiver bank account
        const receiverAccount = await accountsCollection.findOne({
            accountNumber,
            status: "active"
        });

        if (!receiverAccount) {
            return res.status(404).send({
                message: "Active UnityPay bank account not found."
            });
        }

        // 8. Prevent transfer to own bank account
        if (receiverAccount.linkedUserId === firebaseUid) {
            return res.status(400).send({
                message: "You cannot transfer money to your own bank account."
            });
        }

        // 9. Verify receiver user
        const receiverUser = await usersCollection.findOne({
            firebaseUid: receiverAccount.linkedUserId,
            role: "user",
            status: "active"
        });

        if (!receiverUser) {
            return res.status(403).send({
                message: "Receiver bank account owner is not active."
            });
        }

        // 10. Check sender wallet balance
        if (
            !Number.isFinite(Number(senderWallet.balance)) ||
            Number(senderWallet.balance) < transferAmount
        ) {
            return res.status(400).send({
                message: "Insufficient wallet balance."
            });
        }

        // 11. Prepare transaction data
        const transferId = randomBytes(12).toString("hex");
        const now = new Date();

        const cleanDescription =
            typeof description === "string"
                ? description.trim().slice(0, 150)
                : "";

        let transactionId;

        // 12. Atomic balance update
        await session.withTransaction(async () => {

            // Debit sender wallet
            const debitResult = await walletsCollection.updateOne(
                {
                    _id: senderWallet._id,
                    userId: firebaseUid,
                    status: "active",
                    balance: { $gte: transferAmount }
                },
                {
                    $inc: {
                        balance: -transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (debitResult.modifiedCount !== 1) {
                const error = new Error(
                    "Insufficient wallet balance or sender wallet is unavailable."
                );
                error.statusCode = 400;
                throw error;
            }

            // Credit receiver bank account
            const creditResult = await accountsCollection.updateOne(
                {
                    _id: receiverAccount._id,
                    linkedUserId: receiverAccount.linkedUserId,
                    status: "active"
                },
                {
                    $inc: {
                        balance: transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (creditResult.modifiedCount !== 1) {
                const error = new Error(
                    "Receiver bank account could not be credited."
                );
                error.statusCode = 400;
                throw error;
            }

            // Save transaction record
            const transactionData = {
                transferId,

                senderUserId: firebaseUid,
                senderWalletId: senderWallet._id,
                senderPhoneNumber: senderWallet.phoneNumber,
                senderName: senderWallet.name,

                receiverUserId: receiverAccount.linkedUserId,
                receiverAccountId: receiverAccount._id,
                receiverAccountNumber: receiverAccount.accountNumber,
                receiverName: receiverUser.name,

                type: "wallet_to_bank",
                amount: transferAmount,
                description: cleanDescription,

                status: "completed",
                createdAt: now,
                updatedAt: now
            };

            const transactionResult =
                await transactionsCollection.insertOne(
                    transactionData,
                    { session }
                );

            transactionId = transactionResult.insertedId;
        });

        // 13. Success response
        res.status(200).send({
            message: "Money transferred to bank account successfully.",
            transaction: {
                _id: transactionId,
                transferId,
                type: "wallet_to_bank",
                amount: transferAmount,
                senderPhoneNumber: senderWallet.phoneNumber,
                receiverAccountNumber: receiverAccount.accountNumber,
                receiverName: receiverUser.name,
                status: "completed",
                createdAt: now
            }
        });

    } catch (error) {
        console.error("Wallet-to-Bank Transfer Error:", error);

        if (error.code === 11000) {
            return res.status(409).send({
                message: "Duplicate transaction detected."
            });
        }

        res.status(error.statusCode || 500).send({
            message: error.statusCode
                ? error.message
                : "Failed to process wallet-to-bank transfer."
        });

    } finally {
        await session.endSession();
    }
});

    // Wallet-to-Wallet Trasnfer API

    app.post('/wallet-to-wallet-transfer', verifyFirebaseToken, async (req, res) => {
        const session = client.startSession();

        try {
            const {
            receiverPhoneNumber,
            amount,
            transactionPin,
            description
        } = req.body;

        const firebaseUid = req.user.uid;

        // 1. Normalize receiver phone number
        let phoneNumber = String(receiverPhoneNumber || "").trim();

        if (phoneNumber.startsWith("01")) {
            phoneNumber = "+88" + phoneNumber;
        } else if (phoneNumber.startsWith("8801")) {
            phoneNumber = "+" + phoneNumber;
        }

        if (!/^\+8801[3-9]\d{8}$/.test(phoneNumber)) {
            return res.status(400).send({
                message: "Enter a valid Bangladeshi wallet phone number."
            });
        }

        // 2. Validate amount
        const transferAmount = Number(amount);

        if (
            !Number.isFinite(transferAmount) ||
            transferAmount <= 0 ||
            Math.abs(
                transferAmount * 100 -
                Math.round(transferAmount * 100)
            ) > 0.000001
        ) {
            return res.status(400).send({
                message: "Enter a valid amount with maximum 2 decimal places."
            });
        }

        // 3. Validate transaction PIN
        if (!/^\d{4}$/.test(String(transactionPin || ""))) {
            return res.status(400).send({
                message: "Transaction PIN must be exactly 4 digits."
            });
        }

        // 4. Find sender user
        const sender = await usersCollection.findOne({
            firebaseUid,
            role: "user",
            status: "active"
        });

        if (!sender) {
            return res.status(403).send({
                message: "Your customer account is not active or registered."
            });
        }

        // 5. Verify transaction PIN
        if (
            !sender.transactionPinHash ||
            !sender.transactionPinSalt ||
            !/^[a-f0-9]{128}$/i.test(sender.transactionPinHash)
        ) {
            return res.status(400).send({
                message: "Transaction PIN is not configured correctly."
            });
        }

        const enteredPinHash = scryptSync(
            transactionPin,
            sender.transactionPinSalt,
            64
        );

        const savedPinHash = Buffer.from(
            sender.transactionPinHash,
            "hex"
        );

        if (
            enteredPinHash.length !== savedPinHash.length ||
            !timingSafeEqual(enteredPinHash, savedPinHash)
        ) {
            return res.status(401).send({
                message: "Incorrect transaction PIN."
            });
        }

        // 6. Find sender wallet
        const senderWallet = await walletsCollection.findOne({
            userId: firebaseUid,
            status: "active"
        });

        if (!senderWallet) {
            return res.status(404).send({
                message: "Your active wallet was not found."
            });
        }

        // 7. Find receiver wallet
        const receiverWallet = await walletsCollection.findOne({
            phoneNumber,
            status: "active"
        });

        if (!receiverWallet) {
            return res.status(404).send({
                message: "Active receiver wallet not found."
            });
        }

        // 8. Prevent self transfer
        if (receiverWallet.userId === firebaseUid) {
            return res.status(400).send({
                message: "You cannot transfer money to your own wallet."
            });
        }

        // 9. Verify receiver user
        const receiverUser = await usersCollection.findOne({
            firebaseUid: receiverWallet.userId,
            role: "user",
            status: "active"
        });

        if (!receiverUser) {
            return res.status(403).send({
                message: "Receiver wallet owner is not active."
            });
        }

        // 10. Check sender balance
        if (
            !Number.isFinite(Number(senderWallet.balance)) ||
            Number(senderWallet.balance) < transferAmount
        ) {
            return res.status(400).send({
                message: "Insufficient wallet balance."
            });
        }

        // 11. Prepare transaction
        const transferId = randomBytes(12).toString("hex");
        const now = new Date();

        const cleanDescription =
            typeof description === "string"
                ? description.trim().slice(0, 150)
                : "";

        let transactionId;

        // 12. Atomic balance update
        await session.withTransaction(async () => {

            // Debit sender wallet
            const debitResult = await walletsCollection.updateOne(
                {
                    _id: senderWallet._id,
                    userId: firebaseUid,
                    status: "active",
                    balance: { $gte: transferAmount }
                },
                {
                    $inc: {
                        balance: -transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (debitResult.modifiedCount !== 1) {
                const error = new Error(
                    "Insufficient wallet balance or sender wallet unavailable."
                );
                error.statusCode = 400;
                throw error;
            }

            // Credit receiver wallet
            const creditResult = await walletsCollection.updateOne(
                {
                    _id: receiverWallet._id,
                    userId: receiverWallet.userId,
                    status: "active"
                },
                {
                    $inc: {
                        balance: transferAmount
                    },
                    $set: {
                        updatedAt: now
                    }
                },
                { session }
            );

            if (creditResult.modifiedCount !== 1) {
                const error = new Error(
                    "Receiver wallet could not be credited."
                );
                error.statusCode = 400;
                throw error;
            }

            // Save transaction
            const transactionData = {
                transferId,

                senderUserId: firebaseUid,
                senderWalletId: senderWallet._id,
                senderPhoneNumber: senderWallet.phoneNumber,
                senderName: senderWallet.name,

                receiverUserId: receiverWallet.userId,
                receiverWalletId: receiverWallet._id,
                receiverPhoneNumber: receiverWallet.phoneNumber,
                receiverWalletUserId: receiverWallet.userId,
                receiverName: receiverWallet.name,

                type: "wallet_to_wallet",
                amount: transferAmount,
                description: cleanDescription,

                status: "completed",
                createdAt: now,
                updatedAt: now
            };

            const transactionResult =
                await transactionsCollection.insertOne(
                    transactionData,
                    { session }
                );

            transactionId = transactionResult.insertedId;
        });

        // 13. Success response
        res.status(200).send({
            message: "Money transferred to wallet successfully.",
            transaction: {
                _id: transactionId,
                transferId,
                type: "wallet_to_wallet",
                amount: transferAmount,
                senderPhoneNumber: senderWallet.phoneNumber,
                receiverPhoneNumber: receiverWallet.phoneNumber,
                receiverName: receiverWallet.name,
                status: "completed",
                createdAt: now
            }
        });

    } catch (error) {
        console.error("Wallet-to-Wallet Transfer Error:", error);

        if (error.code === 11000) {
            return res.status(409).send({
                message: "Duplicate transaction detected."
            });
        }

        res.status(error.statusCode || 500).send({
            message: error.statusCode
                ? error.message
                : "Failed to process wallet-to-wallet transfer."
        });

    } finally {
        await session.endSession();
    }
});




    // Get Logged-in User Transaction History API


    app.get('/transactions', verifyFirebaseToken, async (req, res) => {
        try {
            const firebaseUid = req.user.uid;

        // 1. Find logged-in user
        const userData = await usersCollection.findOne({
            firebaseUid,
            role: "user"
        });

        if (!userData) {
            return res.status(404).send({
                message: "User not found."
            });
        }

        // 2. Find user's wallet
        const wallet = await walletsCollection.findOne({
            userId: firebaseUid
        });

        const accountId = userData.accountId || null;

        // 3. Build transaction query
        const conditions = [];

        if (accountId) {
            conditions.push(
                { senderAccountId: accountId },
                { receiverAccountId: accountId }
            );
        }

        if (wallet) {
            conditions.push(
                { senderUserId: firebaseUid },
                { receiverWalletUserId: firebaseUid }
            );
        }

        // No bank account or wallet
        if (conditions.length === 0) {
            return res.status(200).send({
                message: "No transaction history found.",
                transactions: []
            });
        }

        // 4. Fetch transactions
        const transactionRecords = await transactionsCollection
            .find({
                $or: conditions
            })
            .sort({ createdAt: -1 })
            .toArray();

        // 5. Format transactions
        const formattedTransactions = transactionRecords.map((transaction) => {

            const isBankSender =
                accountId &&
                String(transaction.senderAccountId) === String(accountId);

            const isBankReceiver =
                accountId &&
                String(transaction.receiverAccountId) === String(accountId);

            const isWalletSender =
                transaction.senderUserId === firebaseUid;

            const isWalletReceiver =
                transaction.receiverWalletUserId === firebaseUid;

            const isSender = Boolean(isBankSender || isWalletSender);

            let category = "Transfer";
            let source = "Bank Account";
            let name = "Unknown";

            switch (transaction.type) {

                case "bank_transfer":
                    category = "Bank → Bank Transfer";
                    source = "Bank Account";
                    name = isSender
                        ? transaction.receiverName
                        : transaction.senderName;
                    break;

                case "bank_to_wallet":
                    category = "Bank → Wallet Transfer";
                    source = isBankSender
                        ? "Bank Account"
                        : "Wallet";
                    name = isSender
                        ? transaction.receiverName
                        : transaction.senderName;
                    break;

                case "wallet_to_bank":
                    category = "Wallet → Bank Transfer";
                    source = isWalletSender
                        ? "Wallet"
                        : "Bank Account";
                    name = isSender
                        ? transaction.receiverName
                        : transaction.senderName;
                    break;

                    case "wallet_to_wallet":
                    category = "Wallet → Wallet Transfer";
                    source = "Wallet";

                    name = isSender
                        ? transaction.receiverName
                        : transaction.senderName;
                    break;

                    case "deposit":
                    category = `${transaction.planType || "Term"} Deposit`;
                    source = transaction.debitSource || "Bank Account";
                    name = "UnityPay Deposit";
                    break;

                    case 'profit_credit':
                    category = 'Deposit Profit';
                    source = transaction.debitSource || 'Bank Account';
                    name = 'UnityPay Deposit';
                    break;


                    default:
                    category = transaction.type || "Transfer";
                    name = isSender
                        ? transaction.receiverName
                        : transaction.senderName;
            }

            return {
                id: transaction._id.toString(),
                transferId: transaction.transferId,

                name,
                category,
                source,

                amount: transaction.amount,

                type: isSender ? "Expend" : "Income",

                ref: transaction.transferId,
                date: transaction.createdAt,
                status: transaction.status,

                senderAccountNumber:
                    transaction.senderAccountNumber || null,

                receiverAccountNumber:
                    transaction.receiverAccountNumber || null,

                receiverPhoneNumber:
                    transaction.receiverPhoneNumber || null,

                description: transaction.description || ""
            };
        });

        // 6. Send response
        res.status(200).send({
            message: "Transaction history fetched successfully.",
            totalTransactions: formattedTransactions.length,
            transactions: formattedTransactions
        });

    } catch (error) {
        console.error("Transaction History Error:", error);

        res.status(500).send({
            message: "Failed to fetch transaction history."
        });
    }
});



// CREATE FDR / DPS DEPOSIT REQUEST


   app.post('/deposits', verifyFirebaseToken, async (req, res) => {
     try {
      const firebaseUid = req.user.uid;

     const {
       planType,
      amount,
      months,
      debitSource
    } = req.body;

    // 1. Validate input
    const depositAmount = Number(amount);
    const duration = Number(months);

    if (!['FDR', 'DPS'].includes(planType)) {
      return res.status(400).send({
        message: 'Invalid deposit plan type.'
      });
    }

    if (!Number.isFinite(depositAmount) || depositAmount <= 0) {
      return res.status(400).send({
        message: 'Please enter a valid deposit amount.'
      });
    }

    if (!Number.isInteger(duration) || duration <= 0) {
      return res.status(400).send({
        message: 'Please select a valid duration.'
      });
    }

    if (!['Bank Account', 'Wallet'].includes(debitSource)) {
      return res.status(400).send({
        message: 'Invalid debit source.'
      });
    }

    // 2. Set fixed simulation profit rate
    const profitRate = planType === 'FDR' ? 7 : 6;

    // 3. Find customer
    const user = await usersCollection.findOne({
      firebaseUid,
      role: 'user',
      status: 'active'
    });

    const wallet = await walletsCollection.findOne({
      userId: firebaseUid,
      status: 'active'
    });

    if (!user && !wallet) {
      return res.status(404).send({
        message: 'Customer account not found.'
      });
    }

    // 4. Validate selected account
    if (debitSource === 'Bank Account') {
      if (!user || !user.accountId) {
        return res.status(400).send({
          message: 'You do not have an active bank account.'
        });
      }

      const bankAccount = await accountsCollection.findOne({
        _id: new ObjectId(user.accountId),
        status: 'active'
      });

      if (!bankAccount) {
        return res.status(400).send({
          message: 'Bank account is not active.'
        });
      }
    }

    if (debitSource === 'Wallet' && !wallet) {
      return res.status(400).send({
        message: 'You do not have an active wallet.'
      });
    }

    // 5. Save deposit request
    const now = new Date();

    const deposit = {
      userId: firebaseUid,
      customerName: user?.name || wallet?.name || 'Customer',

      planType,
      amount: depositAmount,
      months: duration,

      // Profit information
      profitRate,
      profitClaimed: false,
      totalDeposited: depositAmount,
      installmentCount: 0,

      debitSource,

      accountId:
        debitSource === 'Bank Account'
          ? user.accountId
          : null,

      walletId:
        debitSource === 'Wallet'
          ? firebaseUid
          : null,

      status: 'pending',

      createdAt: now,
      updatedAt: now
    };

    const result = await depositsCollection.insertOne(deposit);

    res.status(201).send({
      success: true,
      message: 'Deposit request submitted successfully.',
      depositId: result.insertedId,
      deposit: {
        ...deposit,
        _id: result.insertedId
      }
    });

  } catch (error) {
    console.error('Create Deposit Error:', error);

    res.status(500).send({
      message: 'Failed to submit deposit request.'
    });
  }
});



    // GET CUSTOMER DEPOSIT HISTORY

    app.get('/deposits', verifyFirebaseToken, async (req, res) => {
    try {
        const firebaseUid = req.user.uid;

        const deposits = await depositsCollection
        .find({ userId: firebaseUid })
        .sort({ createdAt: -1 })
        .toArray();

    res.status(200).send({
      success: true,
      totalDeposits: deposits.length,
      deposits
    });

  } catch (error) {
    console.error('Get Deposit History Error:', error);

    res.status(500).send({
      message: 'Failed to fetch deposit history.'
    });
  }
});

   //DPS Installment API
    app.post('/deposits/:id/installments', verifyFirebaseToken, async (req, res) => {
     const session = client.startSession();

        try {
        const firebaseUid = req.user.uid;
        const { id } = req.params;
        const installmentAmount = Number(req.body.amount);

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: 'Invalid deposit plan ID.'
      });
    }

    if (!Number.isFinite(installmentAmount) || installmentAmount <= 0) {
      return res.status(400).send({
        message: 'Please enter a valid installment amount.'
      });
    }

    let resultData;

    await session.withTransaction(async () => {
      const deposit = await depositsCollection.findOne(
        {
          _id: new ObjectId(id),
          userId: firebaseUid,
          planType: 'DPS',
          status: 'approved'
        },
        { session }
      );

      if (!deposit) {
        throw new Error('Approved DPS plan not found.');
      }

      const now = new Date();

            if (deposit.maturityDate &&
        now >= new Date(deposit.maturityDate)
        ) {
        throw new Error(
            'DPS plan has matured. Installment payment is closed.'
        );
        }

        if (deposit.profitClaimed) {
        throw new Error(
            'Profit has already been claimed. Installment payment is closed.'
        );
        }

      if (deposit.debitSource === 'Bank Account') {
        const debitResult = await accountsCollection.updateOne(
          {
            _id: new ObjectId(deposit.accountId),
            linkedUserId: firebaseUid,
            status: 'active',
            balance: { $gte: installmentAmount }
          },
          {
            $inc: { balance: -installmentAmount },
            $set: { updatedAt: now }
          },
          { session }
        );

        if (debitResult.modifiedCount !== 1) {
          throw new Error('Insufficient bank account balance or inactive account.');
        }
      } else if (deposit.debitSource === 'Wallet') {
        const debitResult = await walletsCollection.updateOne(
          {
            userId: firebaseUid,
            status: 'active',
            balance: { $gte: installmentAmount }
          },
          {
            $inc: { balance: -installmentAmount },
            $set: { updatedAt: now }
          },
          { session }
        );

        if (debitResult.modifiedCount !== 1) {
          throw new Error('Insufficient wallet balance or inactive wallet.');
        }
      } else {
        throw new Error('Invalid deposit debit source.');
      }

      const installment = {
        depositId: deposit._id,
        userId: firebaseUid,
        customerName: deposit.customerName,
        planType: 'DPS',
        amount: installmentAmount,
        debitSource: deposit.debitSource,
        status: 'completed',
        createdAt: now
      };

      const installmentResult = await installmentsCollection.insertOne(
        installment,
        { session }
      );

      // Update total deposited amount in the DPS plan
        await depositsCollection.updateOne(
        { _id: deposit._id, userId: firebaseUid },
        {
            $set: {
            totalDeposited:
                Number(deposit.totalDeposited ?? deposit.amount) +
                installmentAmount,
            updatedAt: now,
            },
            $inc: {
            installmentCount: 1,
            },
        },
        { session }
        );

      const transferId = randomBytes(12).toString('hex');

      await transactionsCollection.insertOne(
        {
          transferId,
          senderUserId: firebaseUid,
          senderName: deposit.customerName,
          receiverName: 'UnityPay DPS',
          senderAccountId:
            deposit.debitSource === 'Bank Account'
              ? new ObjectId(deposit.accountId)
              : null,
          senderWalletId:
            deposit.debitSource === 'Wallet'
              ? firebaseUid
              : null,
          type: 'deposit',
          planType: 'DPS',
          debitSource: deposit.debitSource,
          amount: installmentAmount,
          description: 'DPS installment payment',
          status: 'completed',
          createdAt: now,
          updatedAt: now
        },
        { session }
      );

      resultData = {
        installmentId: installmentResult.insertedId,
        amount: installmentAmount
      };
    });

    res.status(201).send({
      success: true,
      message: 'DPS installment paid successfully.',
      installment: resultData
    });

  } catch (error) {
    console.error('DPS Installment Error:', error);

    res.status(400).send({
      message: error.message || 'Failed to pay DPS installment.'
    });

  } finally {
    await session.endSession();
  }
});


     //DPS Installment History API

    app.get('/deposits/:id/installments', verifyFirebaseToken, async (req, res) => {
        try {
            const firebaseUid = req.user.uid;
            const { id } = req.params;

            if (!ObjectId.isValid(id)) {
            return res.status(400).send({
                message: 'Invalid DPS plan ID.'
            });
            }

    const deposit = await depositsCollection.findOne({
      _id: new ObjectId(id),
      userId: firebaseUid,
      planType: 'DPS'
    });

    if (!deposit) {
      return res.status(404).send({
        message: 'DPS plan not found.'
      });
    }

    const installments = await installmentsCollection
      .find({
        depositId: deposit._id,
        userId: firebaseUid
      })
      .sort({ createdAt: -1 })
      .toArray();

    res.send({
      success: true,
      installments
    });

  } catch (error) {
    console.error('Fetch Installments Error:', error);

    res.status(500).send({
      message: 'Failed to fetch installment history.'
    });
  }
}); 

    //DPS Profit Claim
    


app.post('/deposits/:id/claim-profit', verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  const firebaseUid = req.user.uid;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({
      message: 'Invalid deposit ID.'
    });
  }

  const session = client.startSession();

  try {
    let resultData = null;
    let errorMessage = 'Profit claim failed.';

    await session.withTransaction(async () => {
      // 1. Find approved deposit
      const deposit = await depositsCollection.findOne(
        {
          _id: new ObjectId(id),
          userId: firebaseUid,
          status: 'approved',
          profitClaimed: { $ne: true }
        },
        { session }
      );

      if (!deposit) {
        errorMessage =
          'Deposit not found or profit has already been claimed.';
        throw new Error(errorMessage);
      }

      // 2. Validate deposit information
      const now = new Date();

      const approvedDate = new Date(deposit.approvedAt);
      const maturityDate = new Date(deposit.maturityDate);
      const depositAmount = Number(deposit.amount);

      if (
        !deposit.approvedAt ||
        Number.isNaN(approvedDate.getTime()) ||
        !deposit.maturityDate ||
        Number.isNaN(maturityDate.getTime()) ||
        !Number.isFinite(depositAmount) ||
        depositAmount <= 0
      ) {
        errorMessage =
          'Invalid deposit information. Please check approvedAt, maturityDate and amount.';
        throw new Error(errorMessage);
      }

      // 3. Check maturity
      if (now < maturityDate) {
        errorMessage = 'Your deposit has not matured yet.';
        throw new Error(errorMessage);
      }

      if (maturityDate <= approvedDate) {
        errorMessage =
          'Invalid deposit duration. Maturity date must be after approval date.';
        throw new Error(errorMessage);
      }

      // 4. Get profit rate
      const profitRate =
        Number(deposit.profitRate) ||
        (deposit.planType === 'FDR' ? 7 : 6);

      if (!Number.isFinite(profitRate) || profitRate <= 0) {
        errorMessage = 'Invalid deposit profit rate.';
        throw new Error(errorMessage);
      }

      let profitAmount = 0;

      const yearInMs = 365 * 24 * 60 * 60 * 1000;

      // 5. Calculate FDR profit
      if (deposit.planType === 'FDR') {
        const investmentDuration =
          maturityDate.getTime() - approvedDate.getTime();

        profitAmount =
          depositAmount *
          (profitRate / 100) *
          (investmentDuration / yearInMs);
      }

      // 6. Calculate DPS profit
      else if (deposit.planType === 'DPS') {
        // Initial DPS deposit
        const initialDuration =
          maturityDate.getTime() - approvedDate.getTime();

        profitAmount +=
          depositAmount *
          (profitRate / 100) *
          (initialDuration / yearInMs);

        // Additional installments
        const installments = await installmentsCollection
          .find(
            {
              depositId: deposit._id,
              userId: firebaseUid,
              status: 'completed'
            },
            { session }
          )
          .toArray();

        for (const installment of installments) {
          const installmentAmount = Number(installment.amount);
          const installmentDate = new Date(installment.createdAt);

          if (
            !Number.isFinite(installmentAmount) ||
            installmentAmount <= 0 ||
            Number.isNaN(installmentDate.getTime())
          ) {
            errorMessage =
              'Invalid DPS installment information.';
            throw new Error(errorMessage);
          }

          if (installmentDate > maturityDate) {
            errorMessage =
              'An installment has a date after the maturity date.';
            throw new Error(errorMessage);
          }

          const remainingDuration =
            maturityDate.getTime() - installmentDate.getTime();

          profitAmount +=
            installmentAmount *
            (profitRate / 100) *
            (remainingDuration / yearInMs);
        }
      } else {
        errorMessage = 'Invalid deposit plan type.';
        throw new Error(errorMessage);
      }

      // 7. Final profit validation
      if (!Number.isFinite(profitAmount) || profitAmount <= 0) {
        errorMessage =
          'Invalid profit calculation. Please check deposit amount and dates.';
        throw new Error(errorMessage);
      }

      profitAmount = Number(profitAmount.toFixed(2));

      if (profitAmount <= 0) {
        errorMessage = 'Calculated profit is too small to claim.';
        throw new Error(errorMessage);
      }

      // 8. Credit profit to original debit source
      let creditResult;

      if (deposit.debitSource === 'Bank Account') {
        if (
          !deposit.accountId ||
          !ObjectId.isValid(String(deposit.accountId))
        ) {
          errorMessage = 'Invalid bank account information.';
          throw new Error(errorMessage);
        }

        creditResult = await accountsCollection.updateOne(
          {
            _id: new ObjectId(deposit.accountId),
            linkedUserId: firebaseUid,
            status: 'active'
          },
          {
            $inc: { balance: profitAmount },
            $set: { updatedAt: now }
          },
          { session }
        );

      } else if (deposit.debitSource === 'Wallet') {
        creditResult = await walletsCollection.updateOne(
          {
            userId: firebaseUid,
            status: 'active'
          },
          {
            $inc: { balance: profitAmount },
            $set: { updatedAt: now }
          },
          { session }
        );

      } else {
        errorMessage = 'Invalid deposit debit source.';
        throw new Error(errorMessage);
      }

      if (creditResult.modifiedCount !== 1) {
        errorMessage = 'Unable to credit profit to your account.';
        throw new Error(errorMessage);
      }

      // 9. Mark profit as claimed
      const claimResult = await depositsCollection.updateOne(
        {
          _id: deposit._id,
          userId: firebaseUid,
          profitClaimed: { $ne: true },
          status: 'approved'
        },
        {
          $set: {
            profitClaimed: true,
            profitClaimedAt: now,
            profitAmount,
            updatedAt: now
          }
        },
        { session }
      );

      if (claimResult.modifiedCount !== 1) {
        errorMessage = 'Profit has already been claimed.';
        throw new Error(errorMessage);
      }

      // 10. Create profit transaction history
      const transactionData = {
        transferId: randomBytes(12).toString('hex'),

        senderName: 'UnityPay Deposit',
        receiverName: deposit.customerName,

        senderAccountId: null,
        senderWalletId: null,

        receiverAccountId:
          deposit.debitSource === 'Bank Account'
            ? new ObjectId(deposit.accountId)
            : null,

        receiverWalletUserId:
          deposit.debitSource === 'Wallet'
            ? firebaseUid
            : null,

        type: 'profit_credit',
        planType: deposit.planType,
        debitSource: deposit.debitSource,

        amount: profitAmount,

        description: `${deposit.planType} deposit profit credited`,

        status: 'completed',

        createdAt: now,
        updatedAt: now
      };

      await transactionsCollection.insertOne(
        transactionData,
        { session }
      );

      resultData = {
        profitAmount,
        profitRate,
        debitSource: deposit.debitSource,
        planType: deposit.planType
      };
    });

    return res.status(200).send({
      success: true,
      message: 'Profit claimed successfully.',
      ...resultData
    });

  } catch (error) {
    console.error('Profit Claim Error:', error);

    return res.status(400).send({
      message: error.message || 'Failed to claim profit.'
    });

  } finally {
    await session.endSession();
  }
});


 

    // ADMIN - GET ALL DEPOSIT REQUESTS

    app.get('/admin/deposits', verifyFirebaseToken, verifyAdmin, async (req, res) => {
    try {
        const deposits = await depositsCollection
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

        res.status(200).send({
      success: true,
      totalDeposits: deposits.length,
      deposits
    });

  } catch (error) {
    console.error('Admin Get Deposits Error:', error);

    res.status(500).send({
      message: 'Failed to fetch deposit records.'
    });
  }
});

      // ADMIN - APPROVE DEPOSIT REQUEST
    

  app.patch('/admin/deposits/:id/approve',
  verifyFirebaseToken,
  verifyAdmin,
  async (req, res) => {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: 'Invalid deposit ID.'
      });
    }

    const session = client.startSession();

    try {
      let errorMessage = 'Deposit approval failed.';

      await session.withTransaction(async () => {

        // 1. Find pending deposit request
        const deposit = await depositsCollection.findOne(
          {
            _id: new ObjectId(id),
            status: 'pending'
          },
          { session }
        );

        if (!deposit) {
          errorMessage = 'Pending deposit request not found.';
          throw new Error(errorMessage);
        }

        // 2. Deduct balance from selected source
        let balanceUpdate;

        if (deposit.debitSource === 'Bank Account') {

          if (
            !deposit.accountId ||
            !ObjectId.isValid(String(deposit.accountId))
          ) {
            errorMessage = 'Invalid bank account information.';
            throw new Error(errorMessage);
          }

          balanceUpdate = await accountsCollection.updateOne(
            {
              _id: new ObjectId(deposit.accountId),
              linkedUserId: deposit.userId,
              status: 'active',
              balance: { $gte: deposit.amount }
            },
            {
              $inc: {
                balance: -deposit.amount
              },
              $set: {
                updatedAt: new Date()
              }
            },
            { session }
          );

        } else if (deposit.debitSource === 'Wallet') {

          balanceUpdate = await walletsCollection.updateOne(
            {
              userId: deposit.userId,
              status: 'active',
              balance: { $gte: deposit.amount }
            },
            {
              $inc: {
                balance: -deposit.amount
              },
              $set: {
                updatedAt: new Date()
              }
            },
            { session }
          );

        } else {
          errorMessage = 'Invalid deposit debit source.';
          throw new Error(errorMessage);
        }

        if (balanceUpdate.modifiedCount !== 1) {
          errorMessage = 'Insufficient balance or account is inactive.';
          throw new Error(errorMessage);
        }

        // 3. Calculate maturity date and profit rate
        const now = new Date();

        const maturityDate = new Date(now);

        maturityDate.setMonth(
          maturityDate.getMonth() + Number(deposit.months)
        );

        const profitRate =
          deposit.profitRate ??
          (deposit.planType === 'FDR' ? 7 : 6);

        // 4. Update deposit status and plan information
        const updateResult = await depositsCollection.updateOne(
          {
            _id: deposit._id,
            status: 'pending'
          },
          {
            $set: {
              status: 'approved',

              approvedBy: req.user.uid,
              approvedAt: now,

              maturityDate,
              profitRate,

              totalDeposited: Number(deposit.amount),

              installmentCount:
                deposit.planType === 'DPS' ? 1 : 0,

              profitClaimed: false,
              profitClaimedAt: null,

              updatedAt: now
            }
          },
          { session }
        );

        if (updateResult.modifiedCount !== 1) {
          errorMessage = 'Deposit approval failed.';
          throw new Error(errorMessage);
        }

        // 5. Create deposit transaction history record
        const transferId = randomBytes(12).toString('hex');

        const transactionData = {
          transferId,

          senderUserId: deposit.userId,
          senderName: deposit.customerName,

          receiverName: 'UnityPay Deposit',

          senderAccountId:
            deposit.debitSource === 'Bank Account'
              ? new ObjectId(deposit.accountId)
              : null,

          senderWalletId:
            deposit.debitSource === 'Wallet'
              ? deposit.walletId
              : null,

          type: 'deposit',
          planType: deposit.planType,
          debitSource: deposit.debitSource,

          amount: deposit.amount,

          description: `${deposit.planType} deposit approved`,

          status: 'completed',

          createdAt: now,
          updatedAt: now
        };

        await transactionsCollection.insertOne(
          transactionData,
          { session }
        );

      });

      return res.status(200).send({
        success: true,
        message:
          'Deposit approved successfully. Balance deducted and transaction history updated.'
      });

    } catch (error) {
      console.error('Deposit Approval Error:', error);

      return res.status(400).send({
        message: error.message || 'Failed to approve deposit.'
      });

    } finally {
      await session.endSession();
    }
  }
);



     // ADMIN - REJECT DEPOSIT REQUEST

        app.patch('/admin/deposits/:id/reject',
        verifyFirebaseToken,verifyAdmin,
        async (req, res) => {
  
            try {
            const { id } = req.params;
            // 1. Validate deposit ID
            if (!ObjectId.isValid(id)) {
                return res.status(400).send({
                message: 'Invalid deposit ID.'
                });
            }

      // 2. Reject only pending deposit
      const result = await depositsCollection.updateOne(
        {
          _id: new ObjectId(id),
          status: 'pending'
        },
        {
          $set: {
            status: 'rejected',
            rejectedBy: req.user.uid,
            rejectedAt: new Date(),
            updatedAt: new Date()
          }
        }
      );

      if (result.modifiedCount !== 1) {
        return res.status(404).send({
          message: 'Deposit request not found or already processed.'
        });
      }

      res.status(200).send({
        success: true,
        message: 'Deposit request rejected successfully.'
      });

    } catch (error) {
      console.error('Reject Deposit Error:', error);

      res.status(500).send({
        message: 'Failed to reject deposit request.'
      });
    }
  }
);


// GET ALL ADMIN NOTIFICATIONS

    app.get(
        '/admin/notifications',
        verifyFirebaseToken,
        verifyAdmin,
        async (req, res) => {
            try {
            const adminUid = req.user.uid;
            const recentDate = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000
            );

            // 1. Recent customer registrations
            const users = await usersCollection
                .find({
                    role: 'user',
                    createdAt: { $gte: recentDate }
                })
                .sort({ createdAt: -1 })
                .limit(50)
                .toArray();

            // 2. Recent deposit requests
            const deposits = await depositsCollection
                .find({
                    createdAt: { $gte: recentDate }
                })
                .sort({ createdAt: -1 })
                .limit(50)
                .toArray();

            // 3. Recent transactions
            const transactions = await transactionsCollection
                .find({
                    createdAt: { $gte: recentDate }
                })
                .sort({ createdAt: -1 })
                .limit(50)
                .toArray();

            const notifications = [];

            // Customer registration notifications
            users.forEach(user => {
                notifications.push({
                    eventId: `user:${user._id}`,
                    type: 'user_registered',
                    title: 'New Customer Registered',
                    message: `${user.name || 'A customer'} joined UnityPay.`,
                    target: '/admin/users',
                    createdAt: user.createdAt
                });
            });

            // Deposit notifications
            deposits.forEach(deposit => {
                notifications.push({
                    eventId: `deposit:new:${deposit._id}`,
                    type: 'deposit_request',
                    title: 'New Deposit Request',
                    message: `${deposit.customerName || 'A customer'} submitted a ${deposit.planType || 'deposit'} request.`,
                    target: '/admin/deposits',
                    createdAt: deposit.createdAt
                });

                if (deposit.status === 'approved' && deposit.approvedAt) {
                    notifications.push({
                        eventId: `deposit:approved:${deposit._id}`,
                        type: 'deposit_approved',
                        title: 'Deposit Approved',
                        message: `${deposit.customerName || 'A customer'}'s deposit request was approved.`,
                        target: '/admin/deposits',
                        createdAt: deposit.approvedAt
                    });
                }

                if (deposit.status === 'rejected' && deposit.rejectedAt) {
                    notifications.push({
                        eventId: `deposit:rejected:${deposit._id}`,
                        type: 'deposit_rejected',
                        title: 'Deposit Rejected',
                        message: `${deposit.customerName || 'A customer'}'s deposit request was rejected.`,
                        target: '/admin/deposits',
                        createdAt: deposit.rejectedAt
                    });
                }
            });

            // Transaction notifications
            transactions.forEach(transaction => {
                notifications.push({
                    eventId: `transaction:${transaction._id}`,
                    type: 'transaction',
                    title: 'New Transaction',
                    message: transaction.description ||
                        `${transaction.type || 'A'} transaction completed.`,
                    target: '/admin/transactions',
                    createdAt: transaction.createdAt
                });
            });

            // Newest notifications first
            notifications.sort(
                (a, b) =>
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
            );

            const limitedNotifications = notifications.slice(0, 50);

            // Get read notification IDs for this admin
            const readRecords = await adminNotificationReadsCollection
                .find({ adminUid })
                .toArray();

            const readIds = new Set(
                readRecords.map(record => record.eventId)
            );

            const result = limitedNotifications.map(notification => ({
                ...notification,
                isRead: readIds.has(notification.eventId)
            }));

            const unreadCount = result.filter(
                notification => !notification.isRead
            ).length;

            res.status(200).send({
                success: true,
                notifications: result,
                unreadCount
            });

        } catch (error) {
            console.error('Admin Notifications Error:', error);

            res.status(500).send({
                message: 'Failed to fetch notifications.'
            });
        }
    }
);


// MARK SINGLE NOTIFICATION AS READ
app.patch(
    '/admin/notifications/:eventId/read',
    verifyFirebaseToken,
    verifyAdmin,
    async (req, res) => {
        try {
            const { eventId } = req.params;
            const adminUid = req.user.uid;

            await adminNotificationReadsCollection.updateOne(
                { eventId, adminUid },
                {
                    $setOnInsert: {
                        eventId,
                        adminUid,
                        readAt: new Date()
                    }
                },
                { upsert: true }
            );

            res.status(200).send({
                success: true,
                message: 'Notification marked as read.'
            });

        } catch (error) {
            console.error('Mark Notification Read Error:', error);

            res.status(500).send({
                message: 'Failed to update notification.'
            });
        }
    }
);


// MARK ALL NOTIFICATIONS AS READ
app.patch(
    '/admin/notifications/read-all',
    verifyFirebaseToken,
    verifyAdmin,
    async (req, res) => {
        try {
            const adminUid = req.user.uid;
            const recentDate = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000
            );

            const [users, deposits, transactions] = await Promise.all([
                usersCollection.find({
                    role: 'user',
                    createdAt: { $gte: recentDate }
                }).toArray(),

                depositsCollection.find({
                    createdAt: { $gte: recentDate }
                }).toArray(),

                transactionsCollection.find({
                    createdAt: { $gte: recentDate }
                }).toArray()
            ]);

            const eventIds = [];

            users.forEach(user => {
                eventIds.push(`user:${user._id}`);
            });

            deposits.forEach(deposit => {
                eventIds.push(`deposit:new:${deposit._id}`);

                if (deposit.status === 'approved' && deposit.approvedAt) {
                    eventIds.push(`deposit:approved:${deposit._id}`);
                }

                if (deposit.status === 'rejected' && deposit.rejectedAt) {
                    eventIds.push(`deposit:rejected:${deposit._id}`);
                }
            });

            transactions.forEach(transaction => {
                eventIds.push(`transaction:${transaction._id}`);
            });

            if (eventIds.length > 0) {
                await adminNotificationReadsCollection.bulkWrite(
                    eventIds.map(eventId => ({
                        updateOne: {
                            filter: { eventId, adminUid },
                            update: {
                                $setOnInsert: {
                                    eventId,
                                    adminUid,
                                    readAt: new Date()
                                }
                            },
                            upsert: true
                        }
                    }))
                );
            }

            res.status(200).send({
                success: true,
                message: 'All notifications marked as read.'
            });

        } catch (error) {
            console.error('Mark All Notifications Error:', error);

            res.status(500).send({
                message: 'Failed to update notifications.'
            });
        }
    }
);




  // Create Wallet API

    app.post('/wallet-register', verifyFirebaseToken, async (req, res) => {
       const session = client.startSession();

    try {
        const {
            name,
            nidNumber,
            dateOfBirth,
            transactionPin
        } = req.body;

        // 1. Get verified Firebase information
        const firebaseUid = req.user.uid;
        const phoneNumber = req.user.phone_number;

        if (!phoneNumber) {
            return res.status(403).send({
                message: "Please verify your phone number first."
            });
        }

        // 2. Find existing UnityPay user by Firebase UID
        const existingUser = await usersCollection.findOne({
            firebaseUid
        });

        // Only customers can create wallets
        if (existingUser && existingUser.role !== "user") {
            return res.status(403).send({
                message: "Only customer accounts can create a wallet."
            });
        }

        if (existingUser && existingUser.status !== "active") {
            return res.status(403).send({
                message: "Your account is not active."
            });
        }

        // 3. Validate information ONLY for new Wallet customers
        if (!existingUser) {

            if (!name || typeof name !== "string" || !name.trim()) {
                return res.status(400).send({
                    message: "Full name is required."
                });
            }

            if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(String(nidNumber || ""))) {
                return res.status(400).send({
                    message: "NID must contain 10, 13 or 17 digits."
                });
            }

            if (
                typeof dateOfBirth !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)
            ) {
                return res.status(400).send({
                    message: "Valid date of birth is required."
                });
            }

            const birthDate = new Date(`${dateOfBirth}T00:00:00.000Z`);

            if (
                Number.isNaN(birthDate.getTime()) ||
                birthDate.toISOString().slice(0, 10) !== dateOfBirth ||
                birthDate >= new Date()
            ) {
                return res.status(400).send({
                    message: "Please provide a valid date of birth."
                });
            }

            if (!/^\d{4}$/.test(String(transactionPin || ""))) {
                return res.status(400).send({
                    message: "Transaction PIN must be exactly 4 digits."
                });
            }
        }

        // 4. Check whether phone number belongs to another user
        const phoneOwner = await usersCollection.findOne({
            phoneNumber,
            firebaseUid: { $ne: firebaseUid }
        });

        if (phoneOwner) {
            return res.status(409).send({
                message: "This phone number is already linked to another account."
            });
        }

        // 5. Check existing wallet
        const existingWallet = await walletsCollection.findOne({
            userId: firebaseUid
        });

        if (existingWallet) {
            return res.status(409).send({
                message: "You already have a UnityPay Wallet."
            });
        }

        // 6. Generate PIN hash only for a new standalone Wallet customer
        let pinSalt;
        let pinHash;

        if (!existingUser) {
            pinSalt = randomBytes(16).toString("hex");

            pinHash = scryptSync(
                transactionPin,
                pinSalt,
                64
            ).toString("hex");
        }

        let insertedUserId;
        let insertedWalletId;
        let walletOwnerName;

        // 7. Create Wallet and update User atomically
        await session.withTransaction(async () => {

            const currentUser = await usersCollection.findOne(
                { firebaseUid },
                { session }
            );

            // Check wallet again inside transaction
            const currentWallet = await walletsCollection.findOne(
                { userId: firebaseUid },
                { session }
            );

            if (currentWallet) {
                const error = new Error("You already have a UnityPay Wallet.");
                error.statusCode = 409;
                throw error;
            }

            if (currentUser) {

                if (currentUser.role !== "user") {
                    const error = new Error("Only customer accounts can create a wallet.");
                    error.statusCode = 403;
                    throw error;
                }

                if (currentUser.status !== "active") {
                    const error = new Error("Your account is not active.");
                    error.statusCode = 403;
                    throw error;
                }

                if (
                    currentUser.phoneNumber &&
                    currentUser.phoneNumber !== phoneNumber
                ) {
                    const error = new Error(
                        "A different phone number is already linked to your account."
                    );
                    error.statusCode = 409;
                    throw error;
                }

                // Existing Bank Customer
                walletOwnerName = currentUser.name;

                await usersCollection.updateOne(
                    { firebaseUid },
                    {
                        $set: {
                            phoneNumber,
                            updatedAt: new Date()
                        }
                    },
                    { session }
                );

                insertedUserId = currentUser._id;

            } else {

                // New standalone Wallet Customer
                walletOwnerName = name.trim();

                const userData = {
                    firebaseUid,
                    name: walletOwnerName,
                    phoneNumber,
                    nidNumber: String(nidNumber).trim(),
                    dateOfBirth,
                    role: "user",
                    status: "active",
                    transactionPinHash: pinHash,
                    transactionPinSalt: pinSalt,
                    createdAt: new Date(),
                    updatedAt: new Date()
                };

                const userResult = await usersCollection.insertOne(
                    userData,
                    { session }
                );

                insertedUserId = userResult.insertedId;
            }

            // Create Wallet
            const walletData = {
                userId: firebaseUid,
                name: walletOwnerName,
                phoneNumber,
                balance: 0,
                status: "active",
                createdAt: new Date(),
                updatedAt: new Date()
            };

            const walletResult = await walletsCollection.insertOne(
                walletData,
                { session }
            );

            insertedWalletId = walletResult.insertedId;
        });

        // 8. Success response
        res.status(201).send({
            message: "UnityPay Wallet registered successfully.",
            accountType: existingUser ? "existing" : "new",
            userId: insertedUserId,
            walletId: insertedWalletId,
            phoneNumber,
            balance: 0
        });

    } catch (error) {

        console.error("Wallet Registration Error:", error);

        if (error.code === 11000) {
            return res.status(409).send({
                message: "This account or wallet is already registered."
            });
        }

        res.status(error.statusCode || 500).send({
            message: error.message || "Failed to register wallet."
        });

    } finally {
        await session.endSession();
    }
});
  



    // Get Logged-in User Wallet API

    app.get('/wallets', verifyFirebaseToken, async (req, res) => {
        try {
            const firebaseUid = req.user.uid;

        const wallet = await walletsCollection.findOne(
            { userId: firebaseUid },
            {
                projection: {
                    userId: 0
                }
            }
        );

        if (!wallet) {
            return res.status(404).send({
                message: "UnityPay wallet not found.",
                wallet: null
            });
        }

        res.status(200).send({
            message: "Wallet fetched successfully.",
            wallet
        });

    } catch (error) {
        console.error("Get Wallet Error:", error);

        res.status(500).send({
            message: "Failed to fetch wallet."
        });
    }
});



     // Test route
    app.get('/', (req, res) => {
        res.send('Banking Simulation Server is Running!');
    });


    // Server
    app.listen(port, () => {
        console.log(`Banking server is running on port ${port}`);
    });
   }
   catch(err){
        console.log('MongoDB connection failed:', err);
        process.exit(1);
   }
   
}
connectToMongoDB();

