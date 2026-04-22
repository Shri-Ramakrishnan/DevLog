import mongoose from "mongoose";

const validateObjectId = (key) => (req, res, next) => {
  const value = req.params[key];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    res.status(400);
    next(new Error("Invalid resource identifier."));
    return;
  }

  next();
};

export default validateObjectId;
