import db from "../db/db";
import { Product } from "../components/product";
import {
  ProductNotFoundError,
  ProductAlreadyExistsError,
  EmptyProductStockError,
  LowProductStockError,
  DateError,
  groupingError,
} from "../errors/productError";

/**
 * A class that implements the interaction with the database for all product-related operations.
 * You are free to implement any method you need here, as long as the requirements are satisfied.
 */
class ProductDAO {
  registerProducts(
    model: string,
    category: string,
    quantity: number,
    details: string | null,
    sellingPrice: number,
    arrivalDate: string | null
  ) {
    return new Promise<void>((resolve, reject) => {
      //TO DO: implement check to see if model exists, if yes send 409 error message (product already present)
      //TO DO: implement check to see if arrivalDate is after the current date, if yes send 400 error message
      if (arrivalDate && Date.parse(arrivalDate).valueOf() > Date.now()) {
        reject(new DateError());
        return;
      }
      let date;
      if(arrivalDate===null){
         date = new Date().toISOString().split("T")[0];
      }else{
         date=arrivalDate;
      }

      const sql =
        "insert into products (model, category, quantity, details, sellingPrice, arrivalDate) values (?, ?, ?, ?, ?, ?)";
      db.run(
        sql,
        [model, category, quantity, details, sellingPrice, date],
        (err: Error) => {
          if (err) {
            if (
              err.message.includes("UNIQUE constraint failed: products.model")
            ) {
              reject(new ProductAlreadyExistsError());
              return;
            }
            reject(err);
            return;
          }
          resolve();
        }
      );
    });
  }

  changeProductQuantity(
    model: string,
    newQuantity: number,
    changeDate: string | null
  ) {
    return new Promise<number>((resolve, reject) => {
      //TO DO: implement check to see if model is in the DB, if not send 404 error message
      //TO DO: implement check to see if changeDate is after the current date, if yes send 400 error message
      //TO DO: implement check to see if changeDate is before the product arrivalDate, if yes send 400 error message
      const sql = "select * from products where model = ?";
      db.get(sql, [model], (err: Error, row: Product) => {
        if (err) {
          reject(err);
          return;
        }
        if (!row) {
          reject(new ProductNotFoundError());
          return;
        }
        console.log( "changeDate: " +changeDate + "arrivalDate:" + row.arrivalDate)
        if(Date.parse(changeDate).valueOf() > Date.now()){ return reject(new DateError)}//400 error: changeDate is after the current date
        if(Date.parse(changeDate).valueOf() < Date.parse(row.arrivalDate).valueOf()){ return reject(new DateError)}//400 error: changeDate is before the arrival date
        const result = newQuantity + row.quantity;
        const sql =
          "update products set quantity = quantity + ? WHERE model = ?";
        db.run(sql, [newQuantity, model], (err: Error) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(result);
        });
      });
    });
  }

  sellProduct(model: string, quantity: number, sellingDate: string | null) {
    return new Promise<number>((resolve, reject) => {
      //TO DO: implement check to see if model quantity is 0, if yes send a 409 error*
      //TO DO: implement check to see if model availability is lower than requested wuantity, if yes send 409 error message
      if (sellingDate && Date.parse(sellingDate).valueOf() > Date.now()) {
        reject(new DateError());
        return;
      }
      const sql = "select * from products where model = ?";
      db.get(sql, [model], (err: Error, row: Product) => {
        if (err) {
          reject(err);
          return;
        }
        if (!row) {
          reject(new ProductNotFoundError());
          return;
        }
        if(sellingDate && Date.parse(sellingDate).valueOf()<Date.parse(row.arrivalDate).valueOf()){
          return reject(new DateError);
        }
        if (row.quantity === 0) {
          reject(new EmptyProductStockError());
          return;
        }
        if (row.quantity < quantity) {
          reject(new LowProductStockError());
          return;
        }

        const result = row.quantity - quantity;
        const sql =
          "update products set quantity = quantity - ? where model = ?";
        db.run(sql, [quantity, model], (err: Error) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(result);
        });
      });
    });
  }

  getProducts( grouping: string | null,category: string | null,model: string | null) {
    return new Promise<Product[]>((resolve, reject) => {
      if (!grouping && (category || model)) {
        return reject(new groupingError);
      }
      if (grouping === "category" && (!category || model)) {
        return reject( new groupingError);
      }
      if (grouping === "model" && (!model || category )) {
       return  reject(new groupingError);
      }
      let sql = "select * from products";
      if (grouping === "category") {
        sql += " where category = ?";
      } else if (grouping === "model") {
        sql += " where model = ?";
      }
      db.all(sql, [category || model], (err: Error, rows: Product[]) => {
        if (err) {
          reject(err);
          return;
        }
        if (grouping === "model" && rows.length === 0) {
          return reject(new ProductNotFoundError);
        }
        let res: Product[] = [];
        for (let row of rows) {
          res.push(
            new Product(
              row.sellingPrice,
              row.model,
              row.category,
              row.arrivalDate,
              row.details,
              row.quantity
            )
          );
        }
        resolve(res);
      });
    });
  }

  getAvailableProducts(grouping: string | null,category: string | null,model: string | null) {
    return new Promise<Product[]>((resolve, reject) => {
      //TO DO: It should return a 422 error if grouping is null and any of category or model is not null
      //TO DO: It should return a 422 error if grouping is category and category is null OR model is not null
      //TO DO: It should return a 422 error if grouping is model and model is null OR category is not null
      //TO DO: It should return a 404 error if model does not represent a product in the database (only when grouping is model)
      if (!grouping && (category || model)) {
        return reject(new groupingError);
      }
      if (grouping === "category" && (!category || model)) {
        return reject( new groupingError);
      }
      if (grouping === "model" && (!model || category )) {
       return  reject(new groupingError);
      }
      let sql = "select * from products where quantity > 0";
      if (grouping === "category") {
        sql += " AND category = ?";
      } else if (grouping === "model") {
        sql += " AND model = ?";
      }
      db.all(sql, [category || model], (err: Error, rows: Product[]) => {
        if (err) {
          reject(err);
          return;
        }
        if (grouping === "model" && rows.length === 0) {
          return reject(new ProductNotFoundError);
        }
        let res = [];
        for (let row of rows) {
          res.push(
            new Product(
              row.sellingPrice,
              row.model,
              row.category,
              row.arrivalDate,
              row.details,
              row.quantity
            )
          );
        }
        resolve(res);
      });
    });
  }

  deleteAllProducts() {
    return new Promise<boolean>((resolve, reject) => {
      const sql = "delete from products";
      db.run(sql, [], (err: Error) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(true);
      });
    });
  }

  deleteProduct(model: string) {
    return new Promise<boolean>((resolve, reject) => {
      //TO DO: implement check to see if model exists, if not send 404 error message

      const sql = "select * from products where model = ?";
      db.get(sql, [model], (err: Error, row: Product) => {
        if (err) {
          reject(err);
          return;
        }
        if (!row) {
          reject(new ProductNotFoundError());
          return;
        }
        const sql = "delete from products where model = ?";
        db.run(sql, [model], (err: Error) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(true);
        });
      });
    });
  }
}

export default ProductDAO;
