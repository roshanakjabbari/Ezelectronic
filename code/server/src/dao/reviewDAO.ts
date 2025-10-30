/**
 * A class that implements the interaction with the database for all review-related operations.
 * You are free to implement any method you need here, as long as the requirements are satisfied.
 */
import db from "../db/db";
import { ProductReview } from "../components/review";
import { User } from "../components/user";
import { ExistingReviewError, NoReviewProductError } from "../errors/reviewError";

class ReviewDAO {
  // Add the new review
  addReview(model: string, score: number, comment: string, user: User): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      try {
        // Check if the product exists
        const productCheckSql = 'SELECT COUNT(*) as count FROM products WHERE model = ?';
        db.get(productCheckSql, [model], (err: Error | null, row: any) => {
          if (err) {
            return reject(err);
          }
          if (row.count === 0) {
            return reject(new NoReviewProductError());
          }

          // Check if the review already exists
          const reviewCheckSql = 'SELECT COUNT(*) as count FROM reviews WHERE model = ? AND username = ?';
          db.get(reviewCheckSql, [model, user.username], (err: Error | null, row: any) => {
            if (err) {
              return reject(err);
            }
            if (row.count > 0) {
              return reject(new ExistingReviewError());
            }

            // Add the new review
            const sql = 'INSERT INTO reviews (model, username, score, date, comment) VALUES (?, ?, ?, ?, ?)';
            const currentDate = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
            db.run(sql, [model, user.username, score, currentDate, comment], (err: Error | null) => {
              if (err) {
                return reject(err);
              }
              resolve();
            });
          });
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Get review by model
  getReviewsByModel(model: string): Promise<ProductReview[]> {
    return new Promise<ProductReview[]>((resolve, reject) => {
      try {
        const sql = 'SELECT * FROM reviews WHERE model = ?';
        db.all(sql, [model], (err: Error | null, rows: any[]) => {
          if (err) {
            return reject(err);
          }
          const reviews: ProductReview[] = rows.map((row) => ({
            model: row.model,
            user: row.username,
            score: row.score,
            date: row.date,
            comment: row.comment,
          }));
          resolve(reviews);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Delete review by model and user
  deleteReviewByModelAndUser(model: string, user: User): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      try {
        // Check if the product exists
        const productCheckSql = 'SELECT COUNT(*) as count FROM products WHERE model = ?';
        db.get(productCheckSql, [model], (err: Error | null, row: any) => {
          if (err) {
            return reject(err);
          }
          if (row.count === 0) {
            return reject(new NoReviewProductError());
          }

          // Check if the review exists
          const reviewCheckSql = 'SELECT COUNT(*) as count FROM reviews WHERE model = ? AND username = ?';
          db.get(reviewCheckSql, [model, user.username], (err: Error | null, row: any) => {
            if (err) {
              return reject(err);
            }
            if (row.count === 0) {
              return reject(new NoReviewProductError());
            }

            // Delete the review
            const sql = 'DELETE FROM reviews WHERE model = ? AND username = ?';
            db.run(sql, [model, user.username], (err: Error | null) => {
              if (err) {
                return reject(err);
              }
              resolve();
            });
          });
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Delete all reviews by model
  deleteAllReviewsByModel(model: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      try {
        // Check if the product exists
        const productCheckSql = 'SELECT COUNT(*) as count FROM products WHERE model = ?';
        db.get(productCheckSql, [model], (err: Error | null, row: any) => {
          if (err) {
            return reject(err);
          }
          if (row.count === 0) {
            return reject(new NoReviewProductError());
          }

          // Delete all reviews for the model
          const sql = 'DELETE FROM reviews WHERE model = ?';
          db.run(sql, [model], (err: Error | null) => {
            if (err) {
              return reject(err);
            }
            resolve();
          });
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Delete all reviews
  deleteAllReviews(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      try {
        const sql = 'DELETE FROM reviews';
        db.run(sql,[], (err: Error | null) => {
          if (err) {
            return reject(err);
          }
          resolve();
        });
      } catch (error) {
        reject(error);
      }
    });
  }
}

export default ReviewDAO;
