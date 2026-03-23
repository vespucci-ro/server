import { Sequelize, Model, ModelStatic } from 'sequelize';
import { withCache, invalidateCache, CACHE_TTL } from './redis';

/**
 * Wraps Sequelize model methods with automatic Redis caching
 * This is completely transparent - no code changes needed in your app!
 */
export function addCacheToModel<M extends Model>(model: ModelStatic<M>) {
	const originalFindOne = model.findOne.bind(model);
	const originalFindAll = model.findAll.bind(model);
	const originalFindByPk = model.findByPk.bind(model);
	const originalCreate = model.create.bind(model);
	const originalUpdate = model.update.bind(model);
	const originalDestroy = model.destroy.bind(model);

	// Cache findByPk
	model.findByPk = async function (id: any, options?: any) {
		const cacheKey = `${model.name}:pk:${id}`;

		return withCache(
			cacheKey,
			() => originalFindByPk(id, options),
			CACHE_TTL.medium
		);
	} as any;

	// Cache findOne
	model.findOne = async function (options?: any) {
		// Generate cache key from query
		const cacheKey = `${model.name}:findOne:${JSON.stringify(options?.where || {})}`;

		return withCache(
			cacheKey,
			() => originalFindOne(options),
			CACHE_TTL.short
		);
	} as any;

	// Cache findAll
	model.findAll = async function (options?: any) {
		const cacheKey = `${model.name}:findAll:${JSON.stringify(options?.where || {})}`;

		return withCache(
			cacheKey,
			() => originalFindAll(options),
			CACHE_TTL.short
		);
	} as any;

	// Invalidate cache on create
	model.create = async function (values: any, options?: any) {
		const result = await originalCreate(values, options);
		// Invalidate all queries for this model
		await invalidateCache(`${model.name}:*`);
		return result;
	} as any;

	// Invalidate cache on update
	model.update = async function (values: any, options?: any) {
		const result = await originalUpdate(values, options);
		// Invalidate all queries for this model
		await invalidateCache(`${model.name}:*`);
		return result;
	} as any;

	// Invalidate cache on destroy
	model.destroy = async function (options?: any) {
		const result = await originalDestroy(options);
		// Invalidate all queries for this model
		await invalidateCache(`${model.name}:*`);
		return result;
	} as any;

	// Also wrap instance methods
	const originalSave = model.prototype.save;
	const originalDestroy2 = model.prototype.destroy;
	const originalUpdate2 = model.prototype.update;

	model.prototype.save = async function (options?: any) {
		const result = await originalSave.call(this, options);
		await invalidateCache(`${model.constructor.name}:*`);
		return result;
	};

	model.prototype.destroy = async function (options?: any) {
		const result = await originalDestroy2.call(this, options);
		await invalidateCache(`${this.constructor.name}:*`);
		return result;
	};

	model.prototype.update = async function (values: any, options?: any) {
		const result = await originalUpdate2.call(this, values, options);
		await invalidateCache(`${this.constructor.name}:*`);
		return result;
	};
}

/**
 * Automatically wrap all models in sequelize with caching
 */
export function enableCacheForAllModels(sequelize: Sequelize) {
	// Wait for models to be loaded
	const applyCache = () => {
		const models = sequelize.models;
		for (const modelName in models) {
			const model = models[modelName];
			addCacheToModel(model);
			console.log(`✅ Cache enabled for model: ${modelName}`);
		}
	};

	// Apply immediately if models exist, otherwise wait
	if (Object.keys(sequelize.models).length > 0) {
		applyCache();
	} else {
		// Hook into afterBulkSync
		sequelize.addHook('afterBulkSync', () => {
			applyCache();
		});
	}
}
