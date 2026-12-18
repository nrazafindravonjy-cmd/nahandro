// Lets the app import the recipe and ingredient data shared with the web app in ../src/data.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, "../src/data")];
module.exports = config;
