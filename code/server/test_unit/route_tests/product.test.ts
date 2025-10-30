import request from "supertest";
import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import ProductController from "../../src/controllers/productController";
import { Role, User } from "../../src/components/user";
import { app } from "../../index";
import { Category } from "../../src/components/product";
import Authenticator from "../../src/routers/auth";
import ErrorHandler from "../../src/helper";
import dayjs from "dayjs";

const baseURL = "/ezelectronics";
jest.mock("../../src/routers/auth");
jest.mock("../../src/controllers/productController");
// Tests for each route
describe("Product Routes", () => {
  describe("POST /products", () => {
    test("should register a new product", async () => {
      const productData = {
        model: "iPhone 13",
        category: "Smartphone",
        quantity: 10,
        details: "Latest model",
        sellingPrice: 999.99,
        arrivalDate: "2023-06-01",
      };

      // Mock the registerProducts method to avoid actual database operations
      const registerProductsMock = jest
        .spyOn(ProductController.prototype, "registerProducts")
        .mockResolvedValueOnce();

      // Mock the authentication middleware to bypass authentication checks
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isAdminOrManager")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app)
        .post(baseURL + "/products")
        .send(productData);

      // Assert
      expect(response.status).toBe(200);
      expect(registerProductsMock).toHaveBeenCalledTimes(1);
      expect(registerProductsMock).toHaveBeenCalledWith(
        productData.model,
        productData.category,
        productData.quantity,
        productData.details,
        productData.sellingPrice,
        productData.arrivalDate
      );

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });

  describe("PATCH /products/:model", () => {
    test("should update the product quantity", async () => {
      // Arrange
      const model = "iPhone 13";
      const updateData = {
        quantity: 20,
        changeDate: "2023-06-01",
      };
      const expectedQuantity = 20;

      // Mock the changeProductQuantity method to avoid actual database operations
      const changeProductQuantityMock = jest
        .spyOn(ProductController.prototype, "changeProductQuantity")
        .mockResolvedValueOnce(expectedQuantity);

      // Mock the authentication middleware to bypass authentication checks
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isManager")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app)
        .patch(`${baseURL}/products/${model}`)
        .send(updateData);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ quantity: expectedQuantity });
      expect(changeProductQuantityMock).toHaveBeenCalledTimes(1);
      expect(changeProductQuantityMock).toHaveBeenCalledWith(
        model,
        updateData.quantity,
        updateData.changeDate
      );

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });
  describe("PATCH /products/:model/sell", () => {
    test("should sell the product quantity and return the updated quantity", async () => {
      // Arrange
      const model = "iPhone 13";
      const sellData = {
        quantity: 5,
        sellingDate:  dayjs().format('YYYY-MM-DD')
      }
      const expectedRemainingQuantity = 15; // Assuming 15 is the remaining quantity after the sale

      // Mock the sellProduct method to avoid actual database operations
      const sellProductMock = jest
        .spyOn(ProductController.prototype, "sellProduct")
        .mockResolvedValueOnce(expectedRemainingQuantity);

      // Mock the authentication middleware to bypass authentication checks
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isManager")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app)
        .patch(`${baseURL}/products/${model}/sell`)
        .send(sellData);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ quantity: expectedRemainingQuantity });
      expect(sellProductMock).toHaveBeenCalledTimes(1);
      expect(sellProductMock).toHaveBeenCalledWith(
        model,
        sellData.quantity,
        sellData.sellingDate
      );

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });
  describe("GET /products", () => {
    test("should fetch products based on optional parameters", async () => {
      // Arrange
      const queryParams = {
        grouping: "category",
        category: "Smartphone",
        model: "iPhone 13",
      };
      const expectedProducts = [
        // Array of mock products that match the query parameters
        {
          name: "Product 1",
          category: Category.SMARTPHONE,
          quantity: 10,
          sellingPrice: 99.99,
          model: "Model 1",
          arrivalDate: "2022-01-01",
          details: "Details 1",
        },
        // Add more mock products as needed
      ];

      // Mock the getProducts method to avoid actual database operations
      const getProductsMock = jest
        .spyOn(ProductController.prototype, "getProducts")
        .mockResolvedValueOnce(expectedProducts);

      // Mock the authentication middleware to bypass authentication checks
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isAdminOrManager")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app)
        .get(baseURL + "/products")
        .send(queryParams);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedProducts);
      expect(getProductsMock).toHaveBeenCalledTimes(1);
      expect(getProductsMock).toHaveBeenCalledWith(
        queryParams.grouping,
        queryParams.category,
        queryParams.model
      );

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });
  describe("GET /products/available", () => {
    test("should fetch available products based on optional parameters for customers", async () => {
      // Arrange
      const queryParams = {
        grouping: "category",
        category: "Smartphone",
        model: "iPhone 13",
      };
      const expectedProducts = [
        // Array of mock available products that match the query parameters
        {
          name: "Product 1",
          category: Category.SMARTPHONE,
          quantity: 10,
          sellingPrice: 99.99,
          model: "Model 1",
          arrivalDate: "2022-01-01",
          details: "Details 1",
        },
        // Add more mock products as needed
      ];

      // Mock the getAvailableProducts method to avoid actual database operations
      const getAvailableProductsMock = jest
        .spyOn(ProductController.prototype, "getAvailableProducts")
        .mockResolvedValueOnce(expectedProducts);

      // Mock the authentication middleware to bypass authentication checks and allow access for customers
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isCustomer")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app)
        .get(baseURL + "/products/available")
        .send(queryParams);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedProducts);
      expect(getAvailableProductsMock).toHaveBeenCalledTimes(1);
      expect(getAvailableProductsMock).toHaveBeenCalledWith(
        queryParams.grouping,
        queryParams.category,
        queryParams.model
      );

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });
  describe("DELETE /products", () => {
    test("should delete all products for admins or managers", async () => {
      // Arrange
      // Mock the deleteAllProducts method to avoid actual database operations
      const deleteAllProductsMock = jest
        .spyOn(ProductController.prototype, "deleteAllProducts")
        .mockResolvedValueOnce(true);

      // Mock the authentication middleware to bypass authentication checks and allow access for admins or managers
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isAdminOrManager")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app).delete(baseURL + "/products");

      // Assert
      expect(response.status).toBe(200);
      expect(deleteAllProductsMock).toHaveBeenCalledTimes(1);

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });
  describe("DELETE /products/:model", () => {
    test("should delete a product by its model for admins or managers", async () => {
      // Arrange
      const modelToDelete = "iPhone 13";

      // Mock the deleteProduct method to avoid actual database operations
      const deleteProductMock = jest
        .spyOn(ProductController.prototype, "deleteProduct")
        .mockResolvedValueOnce(true);

      // Mock the authentication middleware to bypass authentication checks and allow access for admins or managers
      jest
        .spyOn(Authenticator.prototype, "isLoggedIn")
        .mockImplementation((req, res, next) => next());
      jest
        .spyOn(Authenticator.prototype, "isAdminOrManager")
        .mockImplementation((req, res, next) => next());

      // Mock the validation middleware to bypass validation checks
      jest
        .spyOn(ErrorHandler.prototype, "validateRequest")
        .mockImplementation((req, res, next) => next());

      // Act
      const response = await request(app).delete(
        `${baseURL}/products/${modelToDelete}`
      );

      // Assert
      expect(response.status).toBe(200);
      expect(deleteProductMock).toHaveBeenCalledTimes(1);
      expect(deleteProductMock).toHaveBeenCalledWith(modelToDelete);

      // Clean up mocks after the test
      jest.restoreAllMocks();
    });
  });
});
