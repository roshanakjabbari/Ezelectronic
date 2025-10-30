import { describe, test, expect, beforeAll, afterAll, jest } from "@jest/globals"

import UserController from "../../src/controllers/userController"
import UserDAO from "../../src/dao/userDAO"
import crypto from "crypto"
import db from "../../src/db/db"
import { Database } from "sqlite3"
import { User,Role } from "../../src/components/user"
import { DateError, UnauthorizedUserError, UserNotFoundError } from "../../src/errors/userError"

jest.mock("crypto")
jest.mock("../../src/db/db.ts")

let testUser= new User("test", "test", "test",Role.CUSTOMER,"via rossi 00","");
const userDAO = new UserDAO()
//Example of unit test for the createUser method
//It mocks the database run method to simulate a successful insertion and the crypto randomBytes and scrypt methods to simulate the hashing of the password
//It then calls the createUser method and expects it to resolve true

test("It should resolve true", async () => {
    const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
        callback(null)
        return {} as Database
    });
    const mockRandomBytes = jest.spyOn(crypto, "randomBytes").mockImplementation((size) => {
        return (Buffer.from("salt"))
    })
    const mockScrypt = jest.spyOn(crypto, "scrypt").mockImplementation(async (password, salt, keylen) => {
        return Buffer.from("hashedPassword")
    })
    const result = await userDAO.createUser("username", "name", "surname", "password", "role")
    expect(result).toBe(true)
    mockRandomBytes.mockRestore()
    mockDBRun.mockRestore()
    mockScrypt.mockRestore()
}, 10000)

describe("User DAO tests", ()=>{
    describe("GET requests", ()=>{
        test("getIsUserAuthenticated should resolve to true", async ()=>{
            let authUser={username:"test", password:"test", salt:"test"}
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null,{username:"test", password:"test", salt:"test"})
                return {} as Database}
            );
            const mocktimingSafeEqual = jest.spyOn(crypto, "timingSafeEqual").mockImplementation(() => {
                return (true)
            })
            const result = await userDAO.getIsUserAuthenticated(authUser.username,authUser.password)
            expect(result).toEqual(true)
            mockDBGet.mockRestore()
        })

        test("getIsUserAuthenticated should resolve to false if user is not present in users", async ()=>{
            let authUser={username:"test", password:"test", salt:"test"}
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null,null)
                return {} as Database}
            );
            const mocktimingSafeEqual = jest.spyOn(crypto, "timingSafeEqual").mockImplementation(() => {
                return (true)
            })
            const result = await userDAO.getIsUserAuthenticated(authUser.username,authUser.password)
            expect(result).toEqual(false)
            mockDBGet.mockRestore()
        })

        test("getIsUserAuthenticated should resolve to false if username are different", async ()=>{
            let authUser={username:"test", password:"test", salt:"test"}
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null,{username:"teeeeeeeeeest", password:"test", salt:"test"})
                return {} as Database}
            );
            const mocktimingSafeEqual = jest.spyOn(crypto, "timingSafeEqual").mockImplementation(() => {
                return (true)
            })
            const result = await userDAO.getIsUserAuthenticated(authUser.username,authUser.password)
            expect(result).toEqual(false)
            mockDBGet.mockRestore()
        })

        test("getIsUserAuthenticated should resolve to false if there is no row salt", async ()=>{
            let authUser={username:"test", password:"test", salt:"test"}
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null,{username:"test", password:"test"})
                return {} as Database}
            );
            const mocktimingSafeEqual = jest.spyOn(crypto, "timingSafeEqual").mockImplementation(() => {
                return (true)
            })
            const result = await userDAO.getIsUserAuthenticated(authUser.username,authUser.password)
            expect(result).toEqual(false)
            mockDBGet.mockRestore()
        })

        test("getUserByUsername should resolve to an User", async ()=>{
           
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, testUser)
                return {} as Database}
            );
            const result = await userDAO.getUserByUsername(testUser.username)
            expect(result).toEqual(testUser)
            mockDBGet.mockRestore()
        })

        test("getUserByUsername should resolve to a UserNotFoundError if no user is found", async ()=>{
           
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, null)
                return {} as Database}
            );

            await expect(userDAO.getUserByUsername(testUser.username)).rejects.toThrow(new UserNotFoundError);
            mockDBGet.mockRestore()
        })

        test("getRoleByUsername should resolve to a role", async ()=>{
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, testUser)
                return {} as Database}
            );
            const result = await userDAO.getRoleByUsername(testUser.username)
            expect(result).toEqual(testUser.role)
            mockDBGet.mockRestore()
        })
        test("getRoleByUsername should resolve to a UserNotFoundError if no user is found", async ()=>{
           
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, null)
                return {} as Database}
            );

            await expect(userDAO.getRoleByUsername(testUser.username)).rejects.toThrow(new UserNotFoundError);
            mockDBGet.mockRestore()
        })

        test("getUsers should resolve to an array of Users", async ()=>{
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null, [testUser])
                return {} as Database}
            );
            const result = await userDAO.getUsers()
            expect(result).toEqual([testUser])
            mockDBGet.mockRestore()
        })

        test("getUsers should resolve to an empty array if there are no users", async ()=>{
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null,[])
                return {} as Database}
            );
            const result = await userDAO.getUsers()
            expect(result).toEqual([])
            mockDBGet.mockRestore()
        })

        test("getUsersByRole should resolve to an array of Users with the same role", async ()=>{
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null, [testUser])
                return {} as Database}
            );
            const result = await userDAO.getUsersByRole(testUser.role)
            expect(result).toEqual([testUser])
            mockDBGet.mockRestore()
        })

        test("getUsersByRole should resolve to an empty array if there are no users with that role", async ()=>{
            const mockDBGet = jest.spyOn(db, "all").mockImplementation((sql, params, callback) => {
                callback(null,[])
                return {} as Database}
            );
            const result = await userDAO.getUsersByRole(testUser.role)
            expect(result).toEqual([])
            mockDBGet.mockRestore()
        })
    })


    describe("DELETE requests", ()=>{
        test("deleteUser should delete the user and return true", async ()=>{
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null, testUser)
                return {} as Database}
            );
            const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null, true)
                return {} as Database}
            );
            const result = await userDAO.deleteUser(testUser,testUser.username)
            expect(result).toEqual(true);
            mockDBGet.mockRestore()
            mockDBRun.mockRestore()
        })

        test("deleteAllUsers should delete all the non-admin users in the DB and return true", async ()=>{
            const mockDBRun = jest.spyOn(db, "run").mockImplementation((sql, params, callback) => {
                callback(null, null)
                return {} as Database}
            );
            const result = await userDAO.deleteAllUsers()
            expect(result).toEqual(true);
            mockDBRun.mockRestore()
        })
    })

    describe("UPDATE requests", ()=>{
        test("trying to modify an user should return the modified user", async()=>{
            let x= new User("test", "test", "test",Role.CUSTOMER,"via rossi 00","2020-01-01");
            const mockDBGet=jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                if (sql.includes("SELECT * FROM users WHERE username=?")) {
                    return callback(null,{username:"test",name:"test",surname:"test",role:Role.CUSTOMER,address:"via rossi 00", birthdate:"2020-01-01"});
                } else if (sql.includes("UPDATE users SET name=?, surname=?, address=?, birthdate=? WHERE username=?")) {
                    return callback();
                }
                return {} as Database
            });
            const result = await userDAO.updateUser(x,x.name,x.surname,x.address,x.birthdate,x.username)
            expect(result).toEqual(x);
            mockDBGet.mockRestore()               
        })

        test("trying to update an user that doesn't exist should return a UserNotFound error", async()=>{
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback()
                return {} as Database}
            );
            await expect(userDAO.updateUser(testUser,testUser.name,testUser.surname,testUser.address,testUser.birthdate,testUser.username)).rejects.toThrow(new UserNotFoundError);
            mockDBGet.mockRestore()               
        })

        test("trying to update an user whose birthdate is after the current date should return a DateError (code:400)", async()=>{
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null)
                return {} as Database}
            );
            await expect(userDAO.updateUser(testUser,testUser.name,testUser.surname,testUser.address,"2030-01-01",testUser.username)).rejects.toThrow(new DateError);
            mockDBGet.mockRestore()               
        })

        test("trying to modify an user whose username is not equal to the one of the logged in user should throw a UnauthorizedUserError (code:401)", async()=>{
            const mockDBGet = jest.spyOn(db, "get").mockImplementation((sql, params, callback) => {
                callback(null)
                return {} as Database}
            );
            await expect(userDAO.updateUser(testUser,testUser.name,testUser.surname,testUser.address,testUser.birthdate,"123456")).rejects.toThrow(new UnauthorizedUserError);
            mockDBGet.mockRestore()               
        })
    })

})


