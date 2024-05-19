const { Sequelize } = require("sequelize");
const db = require("../config/Database.js");
const { DataTypes } = Sequelize;

const Agents = db.define(
  "agents",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    middle_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    region_code: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    agency_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    date_of_birth: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    gender: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    promo_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    two_factor_auth: {
      type: DataTypes.TINYINT,
      allowNull: true,
    },
    can_login: {
      type: DataTypes.TINYINT,
      allowNull: true,
    },
    active: {
      type: DataTypes.TINYINT,
      allowNull: true,
    },
    pcc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    available_points: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    claimed: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    pcc_change_count: {
      type: DataTypes.BIGINT,
      allowNull: true,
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

module.exports = { Agents };
