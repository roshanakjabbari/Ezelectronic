import { describe, test, expect, beforeAll, afterAll } from "@jest/globals";
import request from "supertest";
import { app } from "../index";
import { cleanup } from "../src/db/cleanup";

const routePath = "/ezelectronics"; // Base route path for the Product API
// Default product information for testing
const product = {
  model: "GalaxyS21",
  category: "Smartphone",
  quantity: 100,
  details: "Samsung Galaxy S21",
  sellingPrice: 799.99,
  arrivalDate: "2023-06-01",
};
const updateProduct = {
  model: "GalaxyS21",
  category: "Smartphone",
  quantity: 50,
  details: "Updated Samsung Galaxy S21",
  sellingPrice: 699.99,
  arrivalDate: "2023-06-01",
};

// Default user information for logging in and performing actions
const customer = {
  username: "customer",
  name: "customer",
  surname: "customer",
  password: "customer",
  role: "Customer",
};
const admin = {
  username: "admin",
  name: "admin",
  surname: "admin",
  password: "admin",
  role: "Admin",
};
const manager = { username: "manager", password: "manager" };

let customerCookie: string;
let adminCookie: string;

//Helper function that creates a new user in the database.
//Can be used to create a user before the tests or in the tests
//Is an implicit test because it checks if the return code is successful
const postUser = async (userInfo: any) => {
  await request(app).post(`${routePath}/users`).send(userInfo).expect(200);
};

//Helper function that logs in a user and returns the cookie
//Can be used to log in a user before the tests or in the tests
const login = async (userInfo: any) => {
  return new Promise<string>((resolve, reject) => {
    request(app)
      .post(`${routePath}/sessions`)
      .send(userInfo)
      .expect(200)
      .end((err, res) => {
        if (err) {
          reject(err);
        }
        resolve(res.header["set-cookie"][0]);
      });
  });
};

//Before executing tests, we remove everything from our test database, create an Admin user and log in as Admin, saving the cookie in the corresponding variable
beforeAll(async () => {
  cleanup();
  await postUser(admin);
  adminCookie = await login(admin);
  await postUser(customer);
  customerCookie=await login(customer);
});

// After all tests, clean the database
afterAll(() => {
  cleanup();
});

describe("Product routes integration tests", () => {
  describe("POST /products", () => {
    test("It should return a 200 success code and register a new product", async () => {
      const products=await request(app)
        .post(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send(product)
        .expect(200);
        //this is a test but The products is actually inserted in the DB!
    });
    test("It should return a 401 error (unAuthorized) code if the user is not an admin/manager", async () => {
      //to do this test i try to call the route with the cookie of the customer, which is not authorized to enter!
      const products=await request(app)
        .post(`${routePath}/products`)
        .set("Cookie", customerCookie)
        .send(product)
        .expect(401);
    });
    test("It should return a 409 error  code if the product is already present in the DB", async () => {
      //to do this test i try to insert the same model as before!
      const products=await request(app)
        .post(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send(product)
        .expect(409);
    });
    test("It should return a 400 error code if arrivalDate is after the current date", async () => {
      //to do this test i try to insert a model with an arrivalDate which is after the current date!
      const products=await request(app)
        .post(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({model:"iPhone 13", category:"Smartphone",quantity:200,sellingPrice:300, arrivalDate:"2050-01-01"})
        .expect(400);
    });
  });

  describe("PATCH /products/:model", () => {
    //  I DID THIS TESTS AND THEY ARE OK DO NOT MODIFY
    test("It should return a 200 success code and update the product quantity", async () => {
      //send a patch request to update product quantity
        await request(app)
        .patch(`${routePath}/products/${product.model}`)
        .set("Cookie", adminCookie)
        .send({ quantity: 50, changeDate: "2024-02-14" }) //changeDate is optional but ok
        .expect(200);

        /*now we check the product has the updated quantity! the original quantity was: 100,
        we updated it with 50 so now the product shopuld have 250 total quantity*/
      const allProducts = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

        
      const updatedProduct = allProducts.body.find(
        (p: any) => p.model === product.model
      );
      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.quantity).toBe(150); // Original 100 + updated 50
    });

    test("It should return a 404 error code  if model does not represent a product in the database", async () => {
      //  I DID THIS TEST AND IT'S OK DO NOT MODIFY
      await request(app)
        .patch(`${routePath}/products/iPhone 15`)
        .set("Cookie", adminCookie)
        .send({ quantity: 10, changeDate: "2023-06-14" })
        .expect(404);
    });
    test("It should return a 400 error if changeDate is after the current date", async () => {
      //  I DID THIS TEST AND IT'S OK DO NOT MODIFY
      await request(app)
        .patch(`${routePath}/products/${product.model}`)
        .set("Cookie", adminCookie)
        .send({ quantity: 10, changeDate: "2050-01-01" })
        .expect(400);
    });
    test("It should return a 400 error if changeDate is before the arrival date", async () => {
      //  I DID THIS TEST AND IT'S OK DO NOT MODIFY
      await request(app)
        .patch(`${routePath}/products/${product.model}`)
        .set("Cookie", adminCookie)
        .send({ quantity: 10, changeDate: "2000-01-01" })//arrival date was 2023-06-01
        .expect(400);
    });
  });
  describe("PATCH /products/:model/sell", () => {
    test("It should return a 200 success code and reduce the product quantity", async () => {
      //quantity is 150
      await request(app)
        .patch(`${routePath}/products/${product.model}/sell`)
        .set("Cookie", adminCookie)
        .send({ quantity: 20, sellingDate: "2023-06-14" })
        .expect(200);

      const productData = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

      const updatedProduct = productData.body.find(
        (p: any) => p.model === product.model
      );
      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.quantity).toBe(130); // Previous 150 - sold 20
    });

    test("It should return a 404 error code if the product does not exist", async () => {
      //quantity is 150
      await request(app)
        .patch(`${routePath}/products/NotExistingProduct/sell`)
        .set("Cookie", adminCookie)
        .send({ quantity: 20, sellingDate: "2023-06-14" })
        .expect(404);
      //product quantity should not be updated!
        const productData = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

      const updatedProduct = productData.body.find(
        (p: any) => p.model === product.model
      );
      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.quantity).toBe(130); // not updated!
    });

    test("It should return a 400 error if sellingDate is after the current date", async () => {
      //quantity is 150
      await request(app)
        .patch(`${routePath}/products/${product.model}/sell`)
        .set("Cookie", adminCookie)
        .send({ quantity: 20, sellingDate: "2050-01-01" })//sellingDate is after current date!
        .expect(400);

        //product quantity should not be updated!
        const productData = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);
      
        const updatedProduct = productData.body.find(
          (p: any) => p.model === product.model
        );
        expect(updatedProduct).toBeDefined();
        expect(updatedProduct.quantity).toBe(130); // not updated!
    });
  
    test("It should return a 400 error if sellingDate is before the product's arrivalDate", async () => {
      //quantity is 150
      await request(app)
        .patch(`${routePath}/products/${product.model}/sell`)
        .set("Cookie", adminCookie)
        .send({ quantity: 20, sellingDate: "2000-01-01" })//sellingDate is before product arrivalDate
        .expect(400);

        //product quantity should not be updated!
        const productData = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);
      
        const updatedProduct = productData.body.find(
          (p: any) => p.model === product.model
        );
        expect(updatedProduct).toBeDefined();
        expect(updatedProduct.quantity).toBe(130); // not updated!
    });

    test("It should return a 409 error if model represent a product whose available quantity is 0", async () => {
      //quantity is 130, let's sell 130
      await request(app)
        .patch(`${routePath}/products/${product.model}/sell`)
        .set("Cookie", adminCookie)
        .send({ quantity: 130, sellingDate: "2023-06-14" })
        .expect(200);

      //now quantity should be 0!
      await request(app)
      .patch(`${routePath}/products/${product.model}/sell`)
      .set("Cookie", adminCookie)
      .send({ quantity: 130, sellingDate: "2023-06-14" })
      .expect(409);

      //product quantity should be 0!
      const productData = await request(app)
      .get(`${routePath}/products`)
      .set("Cookie", adminCookie)
      .expect(200);
  
      const updatedProduct = productData.body.find(
        (p: any) => p.model === product.model
      );
      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.quantity).toBe(0); // zero!
      //let's reupdate the product quantity, we'll ned it for other tests
      //send a patch request to update product quantity
      await request(app)
      .patch(`${routePath}/products/${product.model}`)
      .set("Cookie", adminCookie)
      .send({ quantity: 200, changeDate: "2024-02-14" }) //new quantity is 200!
      .expect(200);

      /*now we check the product has the updated quantity! it should be 200!*/
    const allProducts = await request(app)
      .get(`${routePath}/products`)
      .set("Cookie", adminCookie)
      .expect(200);

      
    const updatedProduct1 = allProducts.body.find(
      (p: any) => p.model === product.model
    );
    expect(updatedProduct1).toBeDefined();
    expect(updatedProduct1.quantity).toBe(200); //check the new quantity is 200

    });

    test("It should return a 409 error if the available quantity of model is less than the requested quantity", async () => {
      //quantity is 200, let's sell 250
      await request(app)
        .patch(`${routePath}/products/${product.model}/sell`)
        .set("Cookie", adminCookie)
        .send({ quantity: 250, sellingDate: "2023-06-14" })
        .expect(409);

      //now quantity should still be 200!
      const productData = await request(app)
      .get(`${routePath}/products`)
      .set("Cookie", adminCookie)
      .expect(200);
  
      const updatedProduct = productData.body.find(
        (p: any) => p.model === product.model
      );
      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.quantity).toBe(200); // 200!


    });

  });

  describe("GET /products", () => {
    test("It should return an array of products", async () => {
      const products = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

      const productData = products.body.find(
        (p: any) => p.model === product.model
      );
      expect(productData).toBeDefined();
      expect(productData.category).toBe(product.category);
      expect(productData.quantity).toBe(200);
      expect(productData.details).toBe(product.details);
      expect(productData.sellingPrice).toBe(product.sellingPrice);
    });

    test("It should return a 422 error if grouping is null and any of category or model is not null", async () => {
      await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({model:product.model})
        .expect(422);
    });

    test("It should return a 422 error if grouping is category and category is null OR model is not null (checking null category!)", async () => {
      await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({grouping:"category"})
        .expect(422);
    });

    test("It should return a 422 error if grouping is category and category is null OR model is not null (checking model not null!)", async () => {
      await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({grouping:"category",category:"Smartphone",model:product.model})
        .expect(422);
    });

    test("It should return a 422 error if grouping is model and model is null OR category is not null (checking null model!)", async () => {
      await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({grouping:"model"})
        .expect(422);
    });
    test("It should return a 422 error if grouping is model and model is null OR category is not null (checking category not null!)", async () => {
      await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({grouping:"model",category:"Smartphone",model:product.model})
        .expect(422);
    });
    test("It should return a 404 error if model does not represent a product in the database (only when grouping is model)", async () => {
      await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .send({grouping:"model",model:"notExistingProduct"})
        .expect(404);
    });

    
  });

  describe("GET /products/available", () => {
    test("It should return an array of available products for customers", async () => {
      const products = await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", customerCookie)
        .expect(200);

      expect(products.body).toHaveLength(1);
      const productData = products.body.find(
        (p: any) => p.model === product.model
      );
      expect(productData).toBeDefined();
      expect(productData.category).toBe(product.category);
      expect(productData.quantity).toBe(200);
      expect(productData.details).toBe(product.details);
      expect(productData.sellingPrice).toBe(product.sellingPrice);
    });

    test("It should return a 422 error if grouping is null and any of category or model is not null", async () => {
      await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", adminCookie)
        .send({model:product.model})
        .expect(422);
    });

    test("It should return a 422 error if grouping is category and category is null OR model is not null (checking null category!)", async () => {
      await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", adminCookie)
        .send({grouping:"category"})
        .expect(422);
    });

    test("It should return a 422 error if grouping is category and category is null OR model is not null (checking model not null!)", async () => {
      await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", adminCookie)
        .send({grouping:"category",category:"Smartphone",model:product.model})
        .expect(422);
    });

    test("It should return a 422 error if grouping is model and model is null OR category is not null (checking null model!)", async () => {
      await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", adminCookie)
        .send({grouping:"model"})
        .expect(422);
    });
    test("It should return a 422 error if grouping is model and model is null OR category is not null (checking category not null!)", async () => {
      await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", adminCookie)
        .send({grouping:"model",category:"Smartphone",model:product.model})
        .expect(422);
    });
    test("It should return a 404 error if model does not represent a product in the database (only when grouping is model)", async () => {
      await request(app)
        .get(`${routePath}/products/available`)
        .set("Cookie", adminCookie)
        .send({grouping:"model",model:"notExistingProduct"})
        .expect(404);
    });
    

  });
  //  I DID TESTS FROM HERE ONWARDS DO NOT MODIFY,THEY WORK
  describe("DELETE /products/:model", () => {
    test("It should return a 200 success code and delete the specified product", async () => {

      await request(app)
        .delete(`${routePath}/products/${product.model}`)
        .set("Cookie", adminCookie)
        .expect(200);

      const products = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

      expect(products.body).toHaveLength(0);
      // Recreate the product for other tests
      await request(app)
      .post(`${routePath}/products`)
      .set("Cookie", adminCookie)
      .send(product)
      .expect(200);
    });

    test("It should return a 401 error code if the user is not authorized", async () => {
      await request(app)
        .delete(`${routePath}/products/${product.model}`)
        .set("Cookie", customerCookie)
        .expect(401);
    });
    test("It should return a 404 error code if the product does not exist", async () => {
      await request(app)
        .delete(`${routePath}/products/GooglePixel`)
        .set("Cookie", adminCookie)
        .expect(404);
    });
  });

  describe("DELETE /products", () => {
    test("It should return a 200 success code and delete all products", async () => {
      await request(app)
        .delete(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

      const products = await request(app)
        .get(`${routePath}/products`)
        .set("Cookie", adminCookie)
        .expect(200);

      expect(products.body).toHaveLength(0);
    });

    test("It should return a 401 error code if the user is not authorized", async () => {
      await request(app)
        .delete(`${routePath}/products`)
        .set("Cookie", customerCookie)
        .expect(401);
    });
  });
});
