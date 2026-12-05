import Movie from './data/Movie';
import {Account, Client, Databases, Storage, ID, Query, AppwriteException} from 'appwrite';

/* -------------------------------------------------------------------------------------------------
 * Environment variables
 * -----------------------------------------------------------------------------------------------*/
const env = {
    VITE_APPWRITE_BASE_URL: import.meta.env.VITE_APPWRITE_BASE_URL as string | undefined,
    VITE_APPWRITE_PROJECT_ID: import.meta.env.VITE_APPWRITE_PROJECT_ID as string | undefined,
    VITE_APPWRITE_MOVIE_DATABASE_ID: import.meta.env.VITE_APPWRITE_MOVIE_DATABASE_ID as string | undefined,
    VITE_APPWRITE_MOVIE_DATABASE_SCHEMA_ID: import.meta.env.VITE_APPWRITE_MOVIE_DATABASE_SCHEMA_ID as string | undefined,
    VITE_APPWRITE_STORAGE_BUCKET_ID: import.meta.env.VITE_APPWRITE_STORAGE_BUCKET_ID as string | undefined,
};

const missing_env_vars = Object.entries(env)
    .filter(([, value]) => !value)
    .map(([key]) => key);

export const isAppwriteConfigured = missing_env_vars.length === 0;

if (!isAppwriteConfigured) {
    alert(
        `No .env file found, or it is missing values:\n\n${missing_env_vars.join('\n')}\n\n` +
        `Add a .env file to the project root and restart the dev server.`
    );
}

const appwrite_base_url = env.VITE_APPWRITE_BASE_URL ?? '';
const appwrite_project_id = env.VITE_APPWRITE_PROJECT_ID ?? '';
const appwrite_database_id = env.VITE_APPWRITE_MOVIE_DATABASE_ID ?? '';
const appwrite_schema_id = env.VITE_APPWRITE_MOVIE_DATABASE_SCHEMA_ID ?? '';
const appwrite_storage_bucket_id = env.VITE_APPWRITE_STORAGE_BUCKET_ID ?? '';

/* -------------------------------------------------------------------------------------------------
 * Appwrite client
 * -----------------------------------------------------------------------------------------------*/
const appwrite_client = new Client();

// Only configure the client when the env vars exist. setEndpoint(undefined) throws and blanks the page
if (isAppwriteConfigured) {
    appwrite_client
        .setEndpoint(appwrite_base_url)
        .setProject(appwrite_project_id);
}

export const appwrite_account = new Account(appwrite_client);

const appwrite_database = new Databases(appwrite_client);
const appwrite_storage_bucket = new Storage(appwrite_client);

export const getUserProfilePictureUrl = (user_profile_picture_id: string) =>
    appwrite_storage_bucket.getFileView(appwrite_storage_bucket_id, user_profile_picture_id);

export const updateTrendingMoviesCount = async (searchTerm: string, movie: Movie) => {

    if (!isAppwriteConfigured) return;

    try {
        // check if a document exists for the search term
        const document_result = await appwrite_database.listDocuments(appwrite_database_id, appwrite_schema_id, [
            Query.equal('search_term', searchTerm)
        ]);

        if (document_result.documents.length > 0) {
            // The search term exists, so update its count
            const existing_document = document_result.documents[0];

            await appwrite_database.updateDocument(appwrite_database_id, appwrite_schema_id, existing_document.$id, {
                search_count: existing_document.search_count + 1
            });

        } else {
            // Create a new document for the search term
            await appwrite_database.createDocument(appwrite_database_id, appwrite_schema_id, ID.unique(), {
                search_term: searchTerm,
                search_count: 1,
                movie_id: movie.id,
                poster_image_url: `https://image.tmdb.org/t/p/w500/${movie.poster_path}`
            });
        }
    } catch (error: unknown) {
        alert((error as AppwriteException).message);
    }
};

export const fetchTrendingMovies = async () => {

    if (!isAppwriteConfigured) return [];

    try {
        const trending_movies = await appwrite_database.listDocuments(appwrite_database_id, appwrite_schema_id, [
            Query.limit(5),
            Query.orderDesc('search_count')
        ]);

        return trending_movies.documents;

    } catch (error: unknown) {
        alert((error as AppwriteException).message);
        return [];
    }
};