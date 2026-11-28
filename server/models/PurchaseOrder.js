
const mongoose = require("mongoose");

const purchaseOrderSchema = new mongoose.Schema(
  {
    supplierName: {
      type: String,
      required: true,
      trim: true
    },
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    promisedDate: {
      type: Date,
      required: true
    },
    actualDate: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ["Pending", "Delivered"],
      default: "Pending"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("PurchaseOrder", purchaseOrderSchema);
