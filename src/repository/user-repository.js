import User from "../models/User.js";
import CrudRepository from "./crud-repository.js";

class UserRepository extends CrudRepository {
  constructor() {
    super(User);
  }

  async findBy(data) {
    try {
      console.log("UserRepository findBy data", data);
      // populate roles so callers receive role documents (if any)
      const response = await User.findOne(data).populate("roles");
      console.log("UserRepository findBy response", response);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async updatePassword(id, data, populateFields = []) {
    try {
      const query = this.model.findByIdAndUpdate(id, data, { new: true });

      // Optionally populate fields if provided
      if (populateFields && populateFields.length > 0) {
        populateFields.forEach((field) => {
          query.populate(field);
        });
      }

      const result = await query;
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Add a convenience method for updating only the password
  async setPassword(id, hashedPassword) {
    return await this.updatePassword(id, { passwordHash: hashedPassword });
  }

  async findByUsername(username) {
    try {
      // find by name (exact, case-insensitive)
      const user = await User.findOne({
        name: { $regex: new RegExp(`^${username}$`, "i") },
      });
      return user;
    } catch (error) {
      throw error;
    }
  }

  // Add method for finding similar usernames
  async findSimilarUsernames(username, limit = 5) {
    try {
      // search similar names
      const users = await User.find({
        name: { $regex: new RegExp(username, "i") },
      })
        .limit(limit)
        .select("name _id email");

      return users;
    } catch (error) {
      throw error;
    }
  }

  async updateBank(userId, bankId) {
    try {
      // Update the user schema to add the new bank ID to the bank_accounts array
      const result = await User.findByIdAndUpdate(
        userId,
        { $push: { bank_accounts: bankId } }, // Push the new bank ID
        { new: true } // Return the updated document
      );
      return result;
    } catch (error) {
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      const user = await User.findById(id);

      if (!user) {
        throw new Error("User not found");
      }

      const response = await User.findByIdAndDelete(id);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async deleteBank(userId, bankId) {
    try {
      // Update the user schema to add the new bank ID to the bank_accounts array
      const result = await User.findByIdAndUpdate(
        userId,
        { $pull: { bank_accounts: bankId } }, // Push the new bank ID
        { new: true } // Return the updated document
      );
      return result;
    } catch (error) {
      throw error;
    }
  }
}

export { UserRepository };
