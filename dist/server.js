"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const app_1 = __importDefault(require("./app"));
const config_1 = __importDefault(require("./app/config"));
const seedAdmin_1 = __importDefault(require("./app/DB/seedAdmin"));
const seedStorefront_1 = require("./app/DB/seedStorefront");
let server;
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield mongoose_1.default.connect(config_1.default.database_url);
            console.log('Connected to MongoDB Atlas successfully.');
            yield (0, seedAdmin_1.default)();
            yield (0, seedStorefront_1.seedStorefront)();
            server = app_1.default.listen(config_1.default.port, () => {
                console.log(`Electro E-Commerce Hub backend is listening on port ${config_1.default.port}`);
            });
        }
        catch (err) {
            console.error('Failed to start server:', err);
        }
    });
}
main();
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection detected, shutting down...', reason);
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    }
    else {
        process.exit(1);
    }
});
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception detected, shutting down...', err);
    process.exit(1);
});
