import { test, expect, jest, describe } from "@jest/globals"
import UserController from "../../src/controllers/userController"
import UserDAO from "../../src/dao/userDAO"
import { Role, User } from "../../src/components/user"

jest.mock("../../src/dao/userDAO")

//Example of a unit test for the createUser method of the UserController
//The test checks if the method returns true when the DAO method returns true
//The test also expects the DAO method to be called once with the correct parameters

const testUser: User = new User("test", "test", "test", Role.CUSTOMER, "test", "test")
const testAdmin: User = new User("test", "test", "test", Role.ADMIN, "test", "test")

test("It should return true", async () => {
    const testUser = { //Define a test user object
        username: "test",
        name: "test",
        surname: "test",
        password: "test",
        role: "Manager"
    }
    jest.spyOn(UserDAO.prototype, "createUser").mockResolvedValueOnce(true); //Mock the createUser method of the DAO
    const controller = new UserController(); //Create a new instance of the controller
    //Call the createUser method of the controller with the test user object
    const response = await controller.createUser(testUser.username, testUser.name, testUser.surname, testUser.password, testUser.role);

    //Check if the createUser method of the DAO has been called once with the correct parameters
    expect(UserDAO.prototype.createUser).toHaveBeenCalledTimes(1);
    expect(UserDAO.prototype.createUser).toHaveBeenCalledWith(testUser.username,
        testUser.name,
        testUser.surname,
        testUser.password,
        testUser.role);
    expect(response).toBe(true); //Check if the response is true
});

describe("GET requests", () =>{
    test("it should return an array of users", async ()=>{
        jest.spyOn(UserDAO.prototype, "getUsers").mockResolvedValue([testUser]);

        const controller = new UserController();
        const response = await controller.getUsers();
        
        expect(response).toStrictEqual([testUser])
        expect(UserDAO.prototype.getUsers).toHaveBeenCalledTimes(1)
        expect(UserDAO.prototype.getUsers).toHaveBeenCalledWith()
    })

    test("it should return an array of users with a specific role", async ()=>{
        jest.spyOn(UserDAO.prototype, "getUsersByRole").mockResolvedValue([testUser]);

        const controller = new UserController();
        const response = await controller.getUsersByRole(testUser.role);

        expect(response).toStrictEqual([testUser])
        expect(UserDAO.prototype.getUsers).toHaveBeenCalledTimes(1)
        expect(UserDAO.prototype.getUsers).not.toHaveBeenCalledWith(testUser)
    })
    test("it should return an user with a specific username", async ()=>{
        jest.spyOn(UserDAO.prototype, "getUserByUsername").mockResolvedValue(testUser);
        jest.spyOn(UserDAO.prototype, "getRoleByUsername").mockResolvedValue(testUser.role);

        const controller = new UserController();
        const response = await controller.getUserByUsername(testUser, testUser.username);

        expect(response).toBe(testUser)
        expect(UserDAO.prototype.getUsers).toHaveBeenCalledTimes(1)
        expect(UserDAO.prototype.getUsers).not.toHaveBeenCalledWith(testUser)
    })
    test("it should return an user with a specific username and an admin is calling it", async ()=>{
        jest.spyOn(UserDAO.prototype, "getUserByUsername").mockResolvedValue(testUser);
        jest.spyOn(UserDAO.prototype, "getRoleByUsername").mockResolvedValue(testAdmin.role);

        const controller = new UserController();
        const response = await controller.getUserByUsername(testAdmin, testUser.username);

        expect(response).toBe(testUser)
        expect(UserDAO.prototype.getUserByUsername).toHaveBeenCalledTimes(4)
        expect(UserDAO.prototype.getUserByUsername).toHaveBeenCalledWith(testUser.username)
    })
})

describe("DELETE requests", ()=>{
    test("it should delete the user and the user calling it is an admin", async () => {
        jest.spyOn(UserDAO.prototype, "deleteUser").mockResolvedValue(true)
        jest.spyOn(UserDAO.prototype, "getRoleByUsername").mockResolvedValue(Role.ADMIN)

        const controller = new UserController()
    
        const response = await controller.deleteUser(testAdmin, testUser.username)
    
        expect(response).toBe(true)
        expect(UserDAO.prototype.deleteUser).toHaveBeenCalledTimes(1)
        expect(UserDAO.prototype.deleteUser).toHaveBeenCalledWith(testAdmin,testUser.username)
    })

    test("it should delete the user and the user calling it is a customer", async () => {
        jest.spyOn(UserDAO.prototype, "deleteUser").mockResolvedValue(true)
        jest.spyOn(UserDAO.prototype, "getRoleByUsername").mockResolvedValue(Role.CUSTOMER)

        const controller = new UserController()
    
        const response = await controller.deleteUser(testUser, testUser.username)
    
        expect(response).toBe(true)
        expect(UserDAO.prototype.deleteUser).toHaveBeenCalledTimes(2) //it was also called in the test before!
        expect(UserDAO.prototype.getRoleByUsername).toHaveBeenCalledTimes(4)
        expect(UserDAO.prototype.deleteUser).toHaveBeenCalledWith(testUser,testUser.username)
    })

    test("it should delete all users", async () => {
        jest.spyOn(UserDAO.prototype, "deleteAllUsers").mockResolvedValue(true)
        const controller = new UserController()

        const response = await controller.deleteAll()
    
        expect(response).toBe(true)
        expect(UserDAO.prototype.deleteAllUsers).toHaveBeenCalledTimes(1)
        expect(UserDAO.prototype.deleteAllUsers).toHaveBeenCalledWith()
    })
    

})

describe("UPDATE requests", ()=>{
    test("it should update user info", async ()=>{
        jest.spyOn(UserDAO.prototype, "updateUser").mockResolvedValue(testUser)

        const controller = new UserController()

        const response = await controller.updateUserInfo(testUser,testUser.name,testUser.surname,testUser.address,testUser.birthdate,testUser.username);

        expect(response).toBe(testUser)
        expect(UserDAO.prototype.updateUser).toHaveBeenCalledTimes(1)
        expect(UserDAO.prototype.updateUser).toHaveBeenCalledWith(testUser,testUser.name,testUser.surname,testUser.address,testUser.birthdate,testUser.username)

    })
})