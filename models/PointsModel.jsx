const { Sequelize } = require("sequelize");
const db = require("../config/Database.js");
const { DataTypes } = Sequelize;

const Points = db.define(
  "points",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    ticket_number: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    promo_code: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    issued_date: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    issuing_pcc: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    iata_number: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    number_of_segment: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    passpnr: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    agentsign: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    booking_pcc: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    ticket_status: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    region_code: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = { Points };
