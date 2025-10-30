import db from "../db/db";
import { Cart, ProductInCart } from "../components/cart";
import { User } from "../components/user";
import { ProductInCartError, ProductNotInCartError, EmptyCartError} from "../errors/cartError"
import dayjs from "dayjs";
import { Product } from "../components/product";
import { EmptyProductStockError, LowProductStockError, ProductNotFoundError } from "../errors/productError";


/**
 * A class that implements the interaction with the database for all cart-related operations.
 * You are free to implement any method you need here, as long as the requirements are satisfied.
 */
class CartDAO {

    addToCart(user: User, model: string): Promise<boolean> {
        return new Promise<boolean>((resolve, reject) => {
            try {
                // CONSTRAINTS CHECKS
                db.get("SELECT * FROM products WHERE model=?",[model],(err: Error | null, product: any)=>{
                    if(err) {reject(err)}
                    if(!product){
                        //check: product model does not exist? => 404 error
                        reject(new ProductNotFoundError);
                    }else if(product.quantity === 0){
                        //check: product quantity === 0? => 409 error
                        reject(new EmptyProductStockError); 
                    }
                });
                //if we are here everything is good and we can continue
                const sql = "SELECT * FROM carts WHERE customer = ? AND paid = 0"
                db.get(sql, [user.username], async (err: Error | null, row: any) => {
                    if (err) {reject(err)}
                    let cartID:number;
                    if(!row) {
                        //if no cart is found, an empty one is created
                        cartID=await this.createEmptyCart(user.username)
                    }else{
                        //if we have a cart, cartID takes the row.cartID
                        cartID=row.cartID
                    }

                    //here we are sure we have a cart, and cartID is the ID of that cart
                    if(await this.isProductInCart(cartID, model)){
                        //if we already have a product, we just increase the quantity
                        await this.increaseQuantity(cartID, model);
                    } else {
                        //otherwise we put it in the productInCart
                        await this.addProductToCart(cartID, model);
                    }                    
                    await this.updateTotal(cartID);
                    resolve(true)               
                }) 
            
            } catch (error) {
                reject(error);
            }
        })
    }

    increaseQuantity(cartID: number, model: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            try{
                const sql = "UPDATE ProductInCart SET quantity = quantity + 1 WHERE cartID = ? AND model = ?"
                db.run(sql, [cartID, model], (error: Error | null) => {
                    if(error){
                        reject(error)
                    }
                    resolve(true)
                });
            }catch(err){
                reject(err)
            }
        })
    }

    decreaseQuantity(cartID: number, model: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            try{
                const sql = "UPDATE ProductInCart SET quantity = quantity - 1 WHERE cartID = ? AND model = ?"
                db.run(sql, [cartID, model], (error: Error | null) => {
                    if(error){
                        reject(error)
                    }
                    resolve(true)
                });
            }catch(err){
                reject(err)
            }
        })
    }
    isProductInCart(cartID: number, model: string) :Promise<boolean>{
        return new Promise<boolean>((resolve, reject) => {
            try {
                const sql = `SELECT * FROM ProductInCart WHERE model=? AND cartID=?`
                db.get(sql, [model, cartID], (err: Error | null, row: any) => {
                    if(err) {reject(err)}
                    if(!row) {
                        resolve(false)
                    }else{ 
                        resolve(true)
                    }          
                })
            } catch (err) {
                reject(err)
            }
        })
    }
    getProductInCart(cartID: number, model: string) :Promise<ProductInCart>{
        return new Promise<ProductInCart>((resolve, reject) => {
            try {
                const sql = `SELECT * FROM ProductInCart WHERE cartID=? AND model=?`

                db.get(sql, [cartID, model], (err: Error | null, row: any) => {
                    if(err) {reject(err)}
                    if(!row) {
                        const pInCart: ProductInCart = new ProductInCart(model, 0, null, 0);
                        resolve(pInCart);
                    }

                    const pInCart: ProductInCart = new ProductInCart(row.model, row.quantity, row.category, row.price);
                    resolve(pInCart);                    
                })
            } catch (err) {
                reject(err)
            }
        })
    }

    getProductsInCart(cartID: number) :Promise<ProductInCart[]>{
        return new Promise<ProductInCart[]>((resolve, reject) => {
            try {
                const sql = `SELECT * FROM ProductInCart WHERE cartID=?`
                db.all(sql, [cartID], (err: Error | null, rows: any[]) => {
                    if(err) {reject(err)}
                    const products: ProductInCart[] = rows.map(row => new ProductInCart(
                        row.model,
                        row.quantity,
                        row.category,
                        row.price
                    ))
                    resolve(products)
                })
            } catch (err) {
                reject(err)
            }
        })
    }

    addProductToCart(cartID: number, model: string): Promise<boolean> {
        return new Promise<boolean>((resolve, reject) => {
            try{
                const sql1="SELECT * FROM products WHERE model=?"
                db.get(sql1,[model],(err:Error,row:any)=>{
                    if (err) reject(err);
                    const sql2 = "INSERT INTO ProductInCart (cartID, model, quantity,category,price) VALUES (?, ?, 1,?,?)"
                    db.run(sql2, [cartID, model,row.category,row.sellingPrice], (error: Error | null) => {
                        if(error){reject(error)}
                        resolve(true)
                    });
                })

            }catch(err){
                reject(err)
            }
        })
    }
    updateTotal(cartID: number){
        return new Promise((resolve, reject) => {
            try{
                const sql = "SELECT price, quantity FROM ProductInCart WHERE cartID = ? "
                db.all(sql, [cartID], (error: Error | null, rows: any[]) => {
                    if(error){reject(error)}
                    if(!rows){
                        return resolve(false)
                    }
                    let totalProducts = 0;
                    rows.forEach(row => {
                        totalProducts += row.price * row.quantity
                    })

                    const sql2 = "UPDATE carts SET total = ? WHERE cartID = ?"
                    db.run(sql2, [totalProducts, cartID], (error: Error | null) => {
                        if(error){reject(error)}
                        resolve(true)
                    })
                })
            } catch (error) {
                reject(error)
            }
        })
    }
    
    existingProduct(model: string) : Promise<Product> { 
        return new Promise<Product>((resolve, reject) => {
            try {
                const sqlProduct = "SELECT * FROM product WHERE model = ?"
                db.all(sqlProduct, [model], (err : Error | null, row : any) => {
                    if(err)
                        return reject(err)
                    
                    if(!row)
                        return reject(new ProductNotInCartError)
                    else if (row.quantity === 0){
                        return reject(new ProductInCartError) 
                    }                            

                    const product = new Product(row.model, row.category, row.quantity, row.details, row.sellingPrice ,row.arrivalDate);
                    resolve(product);

                })
            } catch(err) {
                return reject(err)
            }
        })
    }

    getCart(user: User): Promise<Cart> {
            return new Promise<Cart>(async (resolve, reject) => {
            try{
                const sql = "SELECT * FROM carts WHERE customer = ? AND paid = 0";
                db.get(sql, [user.username], async (err: Error | null, row: any) => {
                    if(err){
                        reject(err)
                    }

                    // if there is not cart, return empty cart / constraints
                    if(!row) {
                        await this.createEmptyCart(user.username)
                        const cart = new Cart(user.username, false, null, 0, [])
                        resolve(cart)
                    }else{
                    const products = await this.getProductsInCart(row.cartID)
                    const cart = new Cart(row.customer, row.paid === 1, row.paymentDate, row.total, products);
                    resolve(cart);
                    }       
                })
            }
            catch(error) {
                reject(error)
            }
        })
        
        
    }

    createEmptyCart(username: string): Promise<number> {
        return new Promise((resolve, reject) => {
            try{
                const sql1 = "INSERT INTO carts (customer, paid, total) VALUES (?, 0, 0)";
                db.run(sql1, [username], (err: Error | null) => {if(err) {reject(err)}});
                //now i need to return the cartID of the cart i just added
                const sql2= "SELECT * FROM carts WHERE customer=? AND paid=0"
                db.get(sql2, [username], (err: Error | null,row:any) => {
                    if(err) {reject(err)}
                    resolve(row.cartID);
                });
            } catch(e) {
                reject(e)
            }
        })
    }


    checkoutCart(user: User): Promise<boolean> {
        return new Promise<boolean>(async (resolve, reject) => {
        try {
            // CONSTRAINTS CHECKS
            db.get("SELECT * FROM carts WHERE customer = ? AND paid = 0", [user.username], async (err: Error | null, row: any) => {
                if(err) {reject(err)}

                if (!row){ //check: if no information about the cart => 404 error
                    reject (new ProductNotInCartError)
                }
                db.all("SELECT * FROM ProductInCart WHERE cartID=?", [row.cartID], async (err: Error | null, pInCart: any[]) => {
                    if(err) {reject(err)}

                    if(pInCart.length === 0) { //check: if there is no product in cart => 400 error
                        reject(new EmptyCartError)
                    }
                    pInCart.map(productInCart => {
                        db.get("SELECT * FROM products WHERE model=?",[productInCart.model], async (err: Error | null, product: any)=>{
                            if(err) {reject(err)}

                            if(product.quantity === 0){
                                //check: product quantity === 0? => 409 error
                                reject(new EmptyProductStockError); 
                            }else if(productInCart.quantity > product.quantity){
                                //check: product quantity in cart > product quantity in stock => 409 error
                                reject(new LowProductStockError); 
                            }
                        }); 
                    })
                })
            })
            
            const sql = "SELECT * FROM carts WHERE customer = ? AND paid = 0"
            db.get(sql, [user.username], async (err: Error | null, row: any) => {
                if(err) {reject(err)}

                // set paid to 1 and the payment date using dayjs
                const sqlCheckout = " UPDATE carts SET paid = 1, paymentDate = ? WHERE customer = ? AND cartID = ?"
                db.run(sqlCheckout, [dayjs().format("YYYY-MM-DD"), row.customer, row.cartID], (err: Error | null) => {
                    if(err) {reject(err)}
                    resolve(true)
                })

            })
        }
        catch (error){
            reject(error)
        }
    })
    
    
    }

    // used for the constraints in the checkout function 
    getProduct(model: string) :Promise<Product>{
        return new Promise<Product>((resolve, reject) => {
            try {
                const sql = `SELECT * FROM products WHERE model=?`

                db.get(sql, [model], (err: Error | null, row: any) => {
                    if(err) {reject(err)}
                    if(row===undefined) {
                        const p: Product = new Product(0, model, null, null, null, 0);
                        resolve(p);
                    }else{
                        const p: Product = new Product(row.sellingPrice, row.model, row.category, row.arrivalDate, row.details, row.quantity);
                        resolve(p); 
                    }                  
                })
            } catch (err) {
                reject(err)
            }
        })
    }

    getCustomerCarts(user: User): Promise<Cart[]> {
        return new Promise<Cart[]>((resolve, reject) => {
            try{
                const sql = "SELECT * FROM carts WHERE customer = ? AND paid = 1"
                db.all(sql, [user.username], async (err: Error | null, rows: any[]) => {
                    if(err) {return(err)}

                    const carts: Cart[] = [];
                    // if there are no carts return empty carts
                    if(!rows) {
                        resolve(carts)
                    }
                    
                    // if there are carts, iterate and return them
                    for(const row of rows) {
                        const products = await this.getProductsInCart(row.cartID)
                        const cart = new Cart(row.customer, row.paid === 1, row.paymentDate, row.total, products);
                        carts.push(cart)
                    }
                    resolve(carts)
                })
            }
            catch (error) {
                reject(error)
            }
        })
    }
    DeleteProductFromCart(cartID: number, model: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            try{
                const sql = "DELETE from ProductInCart WHERE cartID=? AND model=?"
                db.run(sql, [cartID, model], (error: Error | null, row: any) => {
                    if(error){reject(error)}
                    resolve(true)
                });
            }catch(err){
                reject(err)
            }
        })
    }
    removeProductFromCart(user: User, model: string): Promise<Boolean> {
        return new Promise<Boolean>((resolve, reject) => {
            try {
                // CONSTRAINTS CHECKS
                db.all("SELECT * FROM products WHERE model=?",[model],(err: Error | null, products: any[])=>{
                    products.map(product => {
                        if(err) {reject(err)}
    
                        db.get("SELECT * FROM carts WHERE customer = ? AND paid = 0 ", [user.username], async (err: Error | null, row: any) => {
                            if (err) {reject(err)} 

                            if(model !== product.model){
                                //check: product model isn't an existing product? => 404 error
                                reject(new ProductNotFoundError);
                            }
                            
                            const productInCart = await this.getProductInCart(row.cartID, model)
    
                            if(productInCart.model !== product.model) { // check: if model doesn't represent a valid product => 404 error
                                reject(new ProductNotFoundError)
                            }
                            if(!row || !productInCart){ //check: no info about unpaid cart or no products in cart => 404 error
                                reject(new ProductNotInCartError)
                            }
    
                        })
                    })
                });
                
                const sql = "SELECT * FROM carts WHERE customer = ? AND paid = 0 "
                db.get(sql, [user.username], async (err: Error | null, row: any) => {
                    if (err) {reject(err)}      
                    const productInCart = await this.getProductInCart(row.cartID, model)

                    if(productInCart.quantity > 1) {
                        //product quantity>1 -> we need to decrease it
                        await this.decreaseQuantity(row.cartID, model)
                    } else {
                        //product quantity=0 -> eliminate product from ProductInCart
                        await this.DeleteProductFromCart(row.cartID,model)
                    }
                    await this.updateTotal(row.cartID)
                    resolve(true)

                })
            
            } catch (error) {
                reject(error);
            }
        })
    }

    clearCart(user: User): Promise<Boolean> {
        return new Promise<Boolean>((resolve, reject) => {
            try {
                db.get("SELECT * FROM carts WHERE customer =? AND paid = 0", [user.username], (err: Error | null, row: any) => {
                    if (err) {reject(err);}

                    if(!row) { //check: if there is no info about unpaid cart => 404 error
                        reject(new ProductNotInCartError)
                    }
                })
                const sql = "SELECT * FROM carts WHERE customer =? AND paid = 0"
                // get all the products in the cart
                db.get(sql, [user.username], (err: Error | null, row: any) => {
                    if (err) {
                        reject(err);
                    }

                    const cartID = row.cartID;
                    const sqlDelete = "DELETE FROM ProductInCart WHERE cartID = ?";
                    // clear the cart
                    db.run(sqlDelete, [cartID], (err: Error | null) => {
                        if (err) {
                            reject(err);
                        }
                        resolve(true)
                    })

                    resolve(true)
                })
                
            } catch (error) {
                reject(error);
            }
        })
    }

    deleteAllCarts(): Promise<boolean>{
        return new Promise<boolean>((resolve, reject) => {
            try {
                const sql = "DELETE FROM carts"
                db.run(sql, (err: Error | null) => {
                    if (err) {
                        reject(err)
                    }
                    resolve(true)
                })
                
            } catch (error) {
                reject(error);
            }
        })
    }

    getAllCarts() :Promise<Cart[]> {
            return new Promise<Cart[]>((resolve, reject) => {
            try {
                const sql = "SELECT * FROM carts"
                db.all(sql, async (err: Error | null, rows: any[]) => {
                    if (err) {
                        reject(err);
                    }
                    const carts: Cart[] = [];
                    // if there are no carts return empty carts
                    if (!rows) {
                        return resolve(carts);
                    }

                    // if there are carts, iterate and return them
                    for(const row of rows) {
                        const products = await this.getProductsInCart(row.cartID)
                        const cart = new Cart(row.customer, row.paid === 1, row.paymentDate, row.total, products);
                        carts.push(cart)
                    }

                    resolve(carts)
                })
                
            } catch (error) {
                reject(error);
            }
        })
    
    }

}

export default CartDAO