import { test, expect, jest, describe, beforeEach, it } from "@jest/globals";
import db from "../../src/db/db";
import { Product } from "../../src/components/product";
import {
  DateError,
  ProductNotFoundError,
  ProductAlreadyExistsError,
  EmptyProductStockError,
  LowProductStockError,
} from "../../src/errors/productError";
import ProductDAO from "../../src/dao/productDAO";

// Mock the db module
jest.mock("../../src/db/db");

describe("ProductDAO", () => {
  let productDAO: ProductDAO;

  beforeEach(() => {
    productDAO = new ProductDAO();
    jest.clearAllMocks();
  });

  describe("registerProducts", () => {
    it("should register a new product successfully", async () => {
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null)
      );

      await expect(
        productDAO.registerProducts(
          "model1",
          "category1",
          10,
          "details1",
          100,
          null
        )
      ).resolves.not.toThrow();

      expect(db.run).toHaveBeenCalledWith(
        expect.stringContaining("insert into products"),
        ["model1", "category1", 10, "details1", 100, expect.any(String)],
        expect.any(Function)
      );
    });

    it("should throw ProductAlreadyExistsError if the model already exists", async () => {
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) => {
        const error = new Error("UNIQUE constraint failed: products.model");
        callback(error);
      });

      await expect(
        productDAO.registerProducts(
          "model1",
          "category1",
          10,
          "details1",
          100,
          null
        )
      ).rejects.toThrow(ProductAlreadyExistsError);
    });

    it("should throw DateError if the arrivalDate is in the future", async () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString(); // 1 day in the future

      await expect(
        productDAO.registerProducts(
          "model1",
          "category1",
          10,
          "details1",
          100,
          futureDate
        )
      ).rejects.toThrow(DateError);
    });
    it("should throw Error if there is a problem with database", async () => {
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) => {
        const error = new Error("Database error");
        callback(error);
      });

      await expect(
        productDAO.registerProducts(
          "model1",
          "category1",
          10,
          "details1",
          100,
          null
        )
      ).rejects.toThrow(Error);
    });
  });

  describe("changeProductQuantity", () => {
    it("should update product quantity successfully", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 5 })
      );
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null)
      );

      await expect(
        productDAO.changeProductQuantity("model1", 5, null)
      ).resolves.toBe(10);

      expect(db.run).toHaveBeenCalledWith(
        expect.stringContaining("update products set quantity = quantity + ?"),
        [5, "model1"],
        expect.any(Function)
      );
    });

    it("should throw ProductNotFoundError if the product is not found", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, null)
      );

      await expect(
        productDAO.changeProductQuantity("model1", 5, null)
      ).rejects.toThrow(ProductNotFoundError);
    });

    it("should throw DateError if there is an error in database", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"), null)
      );

      await expect(
        productDAO.changeProductQuantity("model1", 5, null)
      ).rejects.toThrow(Error);
    });
    it("should throw DateError if there is an error in database for update product quantity", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 5 })
      );
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"))
      );

      await expect(
        productDAO.changeProductQuantity("model1", 5, null)
      ).rejects.toThrow(Error);
    });
  });

  describe("sellProduct", () => {
    it("should sell a product successfully", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 10 })
      );
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null)
      );

      await expect(productDAO.sellProduct("model1", 5, null)).resolves.toBe(5);

      expect(db.run).toHaveBeenCalledWith(
        expect.stringContaining("update products set quantity = quantity - ?"),
        [5, "model1"],
        expect.any(Function)
      );
    });

    it("should throw ProductNotFoundError if the product is not found", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, null)
      );

      await expect(productDAO.sellProduct("model1", 5, null)).rejects.toThrow(
        ProductNotFoundError
      );
    });

    it("should throw LowProductStockError if there is not enough stock", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 3 })
      );

      await expect(productDAO.sellProduct("model1", 5, null)).rejects.toThrow(
        LowProductStockError
      );
    });

    it("should throw EmptyProductStockError if the stock is zero", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 0 })
      );

      await expect(productDAO.sellProduct("model1", 5, null)).rejects.toThrow(
        EmptyProductStockError
      );
    });
    it("should throw Error if selling date is in the future", async () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString(); // 1 day in the future

      await expect(
        productDAO.sellProduct("model1", 5, futureDate)
      ).rejects.toThrow(DateError);
    });
    it("should throw Error if there is an error in database", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"), null)
      );

      await expect(productDAO.sellProduct("model1", 5, null)).rejects.toThrow(
        Error
      );
    });
    it("should throw Error if there is an error in database for updating quantity", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 10 })
      );
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"))
      );

      await expect(productDAO.sellProduct("model1", 5, null)).rejects.toThrow(
        Error
      );
    });
  });

  describe("getProducts", () => {
    it("should retrieve products grouped by category", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, [
          {
            sellingPrice: 100,
            model: "model1",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details1",
            quantity: 10,
          },
          {
            sellingPrice: 200,
            model: "model2",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details2",
            quantity: 5,
          },
        ])
      );

      const products = await productDAO.getProducts(
        "category",
        "category1",
        null
      );

      expect(products).toHaveLength(2);
      expect(products[0].model).toBe("model1");
      expect(products[1].model).toBe("model2");
    });
    it("should retrieve products grouped by model", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, [
          {
            sellingPrice: 100,
            model: "model1",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details1",
            quantity: 10,
          },
          {
            sellingPrice: 200,
            model: "model2",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details2",
            quantity: 5,
          },
        ])
      );

      const products = await productDAO.getProducts("model", null, "model1");

      expect(products).toHaveLength(2);
      expect(products[0].model).toBe("model1");
    });
    it("should return error if grouping is null and we have category or model ", async () => {
      await expect(
        productDAO.getProducts(null, "category1", null)
      ).rejects.toThrow(Error);
      await expect(
        productDAO.getProducts(null, null, "model1")
      ).rejects.toThrow(Error);
    });
    it("should return error if grouping is equal to category we dont have category or model ", async () => {
      await expect(
        productDAO.getProducts("category", null, null)
      ).rejects.toThrow(Error);
    });
    it("should return error if grouping is equal to model we dont have category or model ", async () => {
      await expect(productDAO.getProducts("model", null, null)).rejects.toThrow(
        Error
      );
    });
    it("should return database  error if there any", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"), null)
      );

      await expect(
        productDAO.getProducts("category", "category1", null)
      ).rejects.toThrow(Error);
    });

    it("should return error if Model does not represent a product in the database", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, [])
      );

      await expect(
        productDAO.getProducts("model", null, "model1")
      ).rejects.toThrow(Error);
    });
  });

  describe("getAvailableProducts", () => {
    it("should retrieve available products grouped by category", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, [
          {
            sellingPrice: 100,
            model: "model1",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details1",
            quantity: 10,
          },
          {
            sellingPrice: 200,
            model: "model2",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details2",
            quantity: 5,
          },
        ])
      );

      const products = await productDAO.getAvailableProducts(
        "category",
        "category1",
        null
      );

      expect(products).toHaveLength(2);
      expect(products[0].model).toBe("model1");
      expect(products[1].model).toBe("model2");
    });
    it("should retrieve available products grouped by model", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, [
          {
            sellingPrice: 100,
            model: "model1",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details1",
            quantity: 10,
          },
          {
            sellingPrice: 200,
            model: "model2",
            category: "category1",
            arrivalDate: "2023-01-01",
            details: "details2",
            quantity: 5,
          },
        ])
      );

      const products = await productDAO.getAvailableProducts(
        "model",
        null,
        "model1"
      );

      expect(products).toHaveLength(2);
      expect(products[0].model).toBe("model1");
    });
    it("should return error if there is a problem with database", async () => {
      (db.all as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"), null)
      );

      await expect(
        productDAO.getAvailableProducts("category", "category1", null)
      ).rejects.toThrow(Error);
    });
  });
  describe("deleteAllProducts", () => {
    it("should delete all products successfully", async () => {
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null)
      );

      await expect(productDAO.deleteAllProducts()).resolves.toBe(true);

      expect(db.run).toHaveBeenCalledWith(
        expect.stringContaining("delete from products"),
        [],
        expect.any(Function)
      );
    });

    it("should return error if there is a problem with database", async () => {
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"))
      );

      await expect(productDAO.deleteAllProducts()).rejects.toThrow(Error);
    });
  });

  describe("deleteProduct", () => {
    it("should delete a product successfully", async () => {
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null)
      );

      await expect(productDAO.deleteProduct("model1")).resolves.toBe(true);

      expect(db.run).toHaveBeenCalledWith(
        expect.stringContaining("delete from products where model = ?"),
        ["model1"],
        expect.any(Function)
      );
    });

    it("should return error if there is a problem with database when selecting the product from database", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"), null)
      );

      await expect(productDAO.deleteProduct("model1")).rejects.toThrow(Error);
    });
    it("should return error if there is no item with the model in the database", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, null)
      );

      await expect(productDAO.deleteProduct("model1")).rejects.toThrow(
        ProductNotFoundError
      );
    });
    it("should return database error if there is a problem with database when deleting a product", async () => {
      (db.get as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(null, { quantity: 10 })
      );
      (db.run as jest.Mock).mockImplementation((sql, params, callback: any) =>
        callback(new Error("Database error"))
      );

      await expect(productDAO.deleteProduct("model1")).rejects.toThrow(Error);
    });
  });
});
