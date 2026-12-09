import * as os from "node:os";
import { IDatabaseConnection } from "@js-soft/docdb-access-abstractions";
import { MongoClient, MongoClientOptions } from "mongodb";
import { MongoDbCollectionProvider } from "./MongoDbCollectionProvider";

export class MongoDbConnection implements IDatabaseConnection {
    private readonly _client: MongoClient;
    public get client(): MongoClient {
        return this._client;
    }

    public constructor(connectionString: string, config: MongoClientOptions = {}) {
        this._client = new MongoClient(connectionString, {
            ...config,
            ignoreUndefined: true,
            // Supply the OS adapter directly for Jest environments that cannot load it dynamically.
            // https://jira.mongodb.org/browse/NODE-7832
            runtimeAdapters: { ...config.runtimeAdapters, os: config.runtimeAdapters?.os ?? os }
        });
    }

    public async connect(): Promise<this> {
        await this._client.connect();
        return this;
    }

    public getDatabase(name: string): Promise<MongoDbCollectionProvider> {
        const collectionProvider = new MongoDbCollectionProvider(this._client.db(name));
        return Promise.resolve(collectionProvider);
    }

    public async close(): Promise<void> {
        await this._client.close();
    }
}
