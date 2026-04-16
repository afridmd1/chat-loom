import bcryptjs from "bcryptjs";
import { validationResult } from "express-validator";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
//@types
import type { Request, Response, NextFunction } from "express";

//models
import User from "../models/user.js";
import generateToken from "../utils/generateToken.js";

dotenv.config();
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.NODEMAILER_USER,
    pass: process.env.NODEMAILER_PASSWORD,
  },
});

interface SignupRequestBody {
  userName: string;
  email: string;
  gender: string;
  password: string;
}

interface LoginRequestBody {
  email: string;
  password: string;
}

interface ForgotPasswordRequestBody {
  email: string;
}

interface ResetPasswordRequestBody {
  newPassword: string;
}

interface UpdatePasswordRequestBody {
  oldPassword: string;
  newPassword: string;
}

export const signup = async (
  req: Request<{}, {}, SignupRequestBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    //validation errors using express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const error = new Error(errors.array()[0].msg) as any;
      error.statusCode = 400;
      throw error;
    }

    // extract data and remove spaces from ends of string to avoid collisions
    const { userName, email, gender, password } = req.body;
    const trimmedData = {
      userName: userName.trim(),
      email: email.trim(),
      gender: gender.trim(),
      password: password.trim(),
    };

    //check the user name and email in database
    const user = await User.findOne({ email: trimmedData.email });
    if (user) {
      const error = new Error("Email already exist, signin") as any;
      error.statusCode = 403;
      throw error;
    }

    //hash password
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(trimmedData.password, salt);

    //set profile
    let profilePicture;
    if (trimmedData.gender === "male") {
      profilePicture = `https://avatar.iran.liara.run/public/boy?username=${trimmedData.userName.replace(
        /\s/g,
        "",
      )}`;
    } else {
      profilePicture = `https://avatar.iran.liara.run/public/girl?username=${trimmedData.userName.replace(
        /\s/g,
        "",
      )}`;
    }

    //create new user in database
    const newUser = await User.create({
      userName: trimmedData.userName,
      email: trimmedData.email,
      password: hashedPassword,
      gender: trimmedData.gender,
      profilePicture,
    });

    //send email and response
    transporter.sendMail(
      {
        from: '"ChatLoom Admin" <admin001@chatloom.com>',
        to: newUser.email,
        subject: "Greetings",
        html: `<h4>Hi ${newUser.userName},</h4>
              <p>Welcome to the Chatloom.</p>`,
      },
      (error, response) => {
        if (error) {
          console.log(error.message);
        }
      },
    );
    return res
      .status(201)
      .json({ newUser, message: "Your new account has been created" });
  } catch (err: any) {
    if (
      err.message.includes("duplicate key error collection: chat-loom.users")
    ) {
      const error = new Error(
        "Username already in use, choose different one.",
      ) as any;
      error.statusCode = 403;
      return next(error);
    }
    next(err);
  }
};

export const login = async (
  req: Request<{}, {}, LoginRequestBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    //validation errors using express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const error = new Error(errors.array()[0].msg) as any;
      error.statusCode = 400;
      throw error;
    }

    const { email, password } = req.body;
    const trimmedData = {
      email: email.trim(),
      password: password.trim(),
    };

    //find user in db
    const user = await User.findOne({ email: trimmedData.email });
    if (!user) {
      const error = new Error("User not registered") as any;
      error.statusCode = 401;
      throw error;
    }

    //compare password
    const check = await bcryptjs.compare(trimmedData.password, user.password);
    if (!check) {
      const error = new Error("Incorrect password") as any;
      error.statusCode = 401;
      throw error;
    }

    const token = generateToken(
      user._id?.toString(),
      process.env.JWT_LOGINSECRET || "",
      "12h",
    );

    return res
      .status(200)
      .json({ user, token, message: "Logged in successfully" });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (
  req: Request<{}, {}, ForgotPasswordRequestBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    //validation errors using express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const error = new Error(errors.array()[0].msg) as any;
      error.statusCode = 400;
      throw error;
    }

    const { email } = req.body;
    const trimmedData = {
      email: email.trim(),
    };

    //check the user in db
    const user = await User.findOne({ email: trimmedData.email });
    if (!user) {
      const error = new Error("User not registered") as any;
      error.statusCode = 401;
      throw error;
    }

    //create one time link and valid for 15mins
    const token = generateToken(
      user._id?.toString(),
      `ForgotPassword-Secret+${user.password}`,
      "15min",
    );
    const link = `${process.env.CLIENT_URL}/reset-password/${user._id}/${token}`;

    //send link to email
    const result = await transporter.sendMail({
      from: '"ChatLoom Admin" <admin001@chatloom.com>',
      to: user.email,
      subject: "Password reset link",
      html: `<h4>Hi ${user.userName},</h4>
              <p>Click this <a href=${link}>link</a> to reset your password.</p>
              <p>Note: The link will expire in 15 minutes and one time use only.</p>`,
    });

    if (result.accepted.length === 0) {
      const error = new Error("Failed to send email, please try again") as any;
      error.statusCode = 401;
      throw error;
    }

    return res
      .status(200)
      .json({ token, link, message: "Email sent successfully" });
  } catch (err: any) {
    if (err.message.includes("Invalid login")) {
      const error = new Error("Failed to send email, please try again") as any;
      error.statusCode = 424;
      return next(error);
    }
    next(err);
  }
};

export const resetPassword = async (
  req: Request<{}, {}, ResetPasswordRequestBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    //validation errors using express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const error = new Error(errors.array()[0].msg) as any;
      error.statusCode = 400;
      throw error;
    }

    const { userId } = req;
    const { newPassword } = req.body;
    const trimmedData = {
      newPassword: newPassword.trim(),
    };

    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(trimmedData.newPassword, salt);

    const user = await User.findById(userId);

    if (!user) {
      const error = new Error("User not found") as any;
      error.statusCode = 404;
      throw error;
    }

    user.password = hashedPassword;

    await user.save();

    //send email and response
    transporter.sendMail(
      {
        from: '"ChatLoom Admin" <admin001@chatloom.com>',
        to: user.email,
        subject: "Password changed",
        html: `<h4>Hi ${user.userName},</h4>
                  <p>Your password has been reset successfully.</p>`,
      },
      (error, response) => {
        if (error) {
          console.log(error.message);
        }
      },
    );
    return res
      .status(201)
      .json({ user, message: "The password has been reset successfully" });
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (
  req: Request<{}, {}, UpdatePasswordRequestBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const error = new Error(errors.array()[0].msg) as any;
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findById(req.userId);

    if (!user) {
      const error = new Error("User not found") as any;
      error.statusCode = 404;
      throw error;
    }

    const check = await bcryptjs.compare(oldPassword, user.password);

    if (!check) {
      const error = new Error("Incorrect old password") as any;
      error.statusCode = 401;
      throw error;
    }

    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(newPassword, salt);
    user.password = hashedPassword;
    await user.save();

    return res.status(201).json({ message: "Password changed successfully" });
  } catch (err) {
    next(err);
  }
};
