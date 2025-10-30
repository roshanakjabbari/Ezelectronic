import { test, expect, jest, describe, beforeEach, afterEach } from "@jest/globals"
import request from 'supertest'
import { app } from "../../index"
import {Role,User} from "../../src/components/user"
import Authenticator from "../../src/routers/auth"
import UserController from "../../src/controllers/userController"
const baseURL = "/ezelectronics"
import { UserNotFoundError } from "../../src/errors/userError"
jest.mock("../../src/controllers/userController")
jest.mock("../../src/routers/auth")

let testAdmin= new User("admin", "admin", "admin",Role.ADMIN,"","");
let testCustomer= new User("customer", "customer", "customer",Role.CUSTOMER,"via rossi 00","2000-01-01");
//Example of a unit test for the POST ezelectronics/users route
//The test checks if the route returns a 200 success code
//The test also expects the createUser method of the controller to be called once with the correct parameters

let testUser={ //Define a test user object sent to the route
    username: "test",
    name: "test",
    surname: "test",
    password: "test",
    role: "Manager"
}
describe("User route tests", ()=>{
    describe("POST /users", () =>{
        test("It should return a 200 success code", async () => {
            jest.spyOn(UserController.prototype, "createUser").mockResolvedValueOnce(true) //Mock the createUser method of the controller
            const response = await request(app).post(baseURL + "/users").send(testUser) //Send a POST request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.createUser).toHaveBeenCalledTimes(1) //Check if the createUser method has been called once
            //Check if the createUser method has been called with the correct parameters
            expect(UserController.prototype.createUser).toHaveBeenCalledWith(testUser.username,
                testUser.name,
                testUser.surname,
                testUser.password,
                testUser.role)
        })

    })
    
    describe("GET /users", ()=>{
        test("it should return an array of users", async ()=>{

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {
                return next();
            })

            jest.spyOn(Authenticator.prototype, "isAdmin").mockImplementation((req, res, next) => {
                return next();
            })

            jest.spyOn(UserController.prototype, "getUsers").mockResolvedValueOnce([testCustomer]) //Mock the getUsers method of the controller
            const response = await request(app).get(baseURL + "/users") //Send a GET request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.getUsers).toHaveBeenCalledTimes(1) //Check if the getUsers method has been called once
            //Check if the getUsers method has been called with the correct parameters
            expect(UserController.prototype.getUsers).toHaveBeenCalledWith()
        })

        test("it should return an array of users with a specific role", async ()=>{

            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(Authenticator.prototype, "isAdmin").mockImplementation((req, res, next) => {return next();})

            jest.spyOn(UserController.prototype, "getUsersByRole").mockResolvedValueOnce([testCustomer]) //Mock the getUsersByRole method of the controller
            const response = await request(app).get(baseURL + "/users/roles/" + Role.CUSTOMER) //Send a GET request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.getUsersByRole).toHaveBeenCalledTimes(1) //Check if the getUsersByRole method has been called once
            //Check if the getUsersByRole method has been called with the correct parameters
            expect(UserController.prototype.getUsersByRole).toHaveBeenCalledWith(Role.CUSTOMER)
        })

        test("it should return an user with a specific username", async ()=>{
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(UserController.prototype, "getUserByUsername").mockResolvedValueOnce(testCustomer) //Mock the getUserByUsername method of the controller
            const response = await request(app).get(baseURL + "/users/" + testCustomer.username) //Send a GET request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.getUserByUsername).toHaveBeenCalledTimes(1) //Check if the getUsersByRole method has been called once
            //Check if the getUserByUsername method has been called with the correct parameters
            expect(response.body).toEqual(testCustomer);
        })
    })

    describe("DELETE /users", ()=>{
        test("it should delete an user", async ()=>{
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(Authenticator.prototype, "isAdmin").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(UserController.prototype, "deleteUser").mockResolvedValueOnce(true) //Mock the deleteUser method return value  of the controller
            const response = await request(app).delete(baseURL + "/users/" + testCustomer.username) //Send a DELETE request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.deleteUser).toHaveBeenCalledTimes(1) //Check if the deleteUser method has been called once
        })

        test("it should delete all users", async ()=>{
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(Authenticator.prototype, "isAdmin").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(UserController.prototype, "deleteAll").mockResolvedValueOnce(true) //Mock the deleteAll method return value  of the controller
            const response = await request(app).delete(baseURL + "/users/") //Send a DELETE request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.deleteAll).toHaveBeenCalledTimes(1) //Check if the deleteUser method has been called once
        })
    })
    describe("PATCH /users", ()=>{
        test("it should update user info", async ()=>{
            jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
            jest.spyOn(UserController.prototype, "updateUserInfo").mockResolvedValueOnce(testCustomer) //Mock the updateUserInfo method return value  of the controller
            const response = await request(app).patch(baseURL + "/users/" + testCustomer.name).send(testCustomer) //Send a PATCH request to the route
            expect(response.status).toBe(200) //Check if the response status is 200
            expect(UserController.prototype.updateUserInfo).toHaveBeenCalledTimes(1) //Check if the updateUserInfo method has been called once

        })
    })
})

describe("user aythentication routes", ()=>{
    test("it should login the user and return 200 status code", async()=>{
        jest.spyOn(Authenticator.prototype, "login").mockResolvedValueOnce(testCustomer) //Mock the login method return value  of the Authenticator
        const response = await request(app).post(baseURL + "/sessions/").send(testUser) //Send a POST request to the route
        expect(response.status).toBe(200);
        expect(Authenticator.prototype.login).toHaveBeenCalledTimes(1) //Check if the login method has been called once
    })

    test("it should logout the user and return 200 status code", async()=>{
        jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
        jest.spyOn(Authenticator.prototype, "logout").mockResolvedValueOnce(null) //Mock the logout method return value  of the Authenticator
        const response = await request(app).delete(baseURL + "/sessions/current") //Send a POST request to the route
        expect(response.status).toBe(200);
        expect(Authenticator.prototype.logout).toHaveBeenCalledTimes(1) //Check if the login method has been called once
    })

    test("it should retrieve the current user and return 200 status code", async()=>{
        jest.spyOn(Authenticator.prototype, "isLoggedIn").mockImplementation((req, res, next) => {return next();})
        const response = await request(app).get(baseURL + "/sessions/current") //Send a POST request to the route
        expect(response.status).toBe(200);
    })

})

