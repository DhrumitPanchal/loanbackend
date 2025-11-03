import ModulePermission from "../models/ModulePermission.js";
import CrudRepository from "./crud-repository.js";

class ModulePermissionRepository extends CrudRepository {
  constructor() {
    super(ModulePermission);
  }

  async findByPermission(permission, limit = 10) {
    try {
      const items = await ModulePermission.find({
        permission: { $regex: new RegExp(permission, "i") },
      })
        .limit(limit)
        .exec();
      return items;
    } catch (error) {
      throw error;
    }
  }
}

export { ModulePermissionRepository };
