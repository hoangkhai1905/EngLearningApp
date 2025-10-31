// // services/oxford-api.ts
// import { ERROR_MESSAGES, OXFORD_CONFIG } from '@/constants/config';
// import type { APIError, OxfordResponse, ParsedWordData } from '@/types';
// import axios, { AxiosInstance } from 'axios';

// class OxfordAPIService {
//   private static instance: OxfordAPIService;
//   private axiosInstance: AxiosInstance;

//   private constructor() {
//     this.axiosInstance = axios.create({
//       baseURL: OXFORD_CONFIG.BASE_URL,
//       timeout: OXFORD_CONFIG.TIMEOUT,
//       headers: {
//         'app_id': OXFORD_CONFIG.APP_ID,
//         'app_key': OXFORD_CONFIG.APP_KEY,
//       },
//     });

//     // Interceptors
//     this.axiosInstance.interceptors.response.use(
//       (response) => response,
//       (error) => {
//         const apiError: APIError = {
//           message: error.response?.data?.message || ERROR_MESSAGES.API_ERROR,
//           status: error.response?.status,
//           data: error.response?.data,
//         };
//         return Promise.reject(apiError);
//       }
//     );
//   }

//   public static getInstance(): OxfordAPIService {
//     if (!OxfordAPIService.instance) {
//       OxfordAPIService.instance = new OxfordAPIService();
//     }
//     return OxfordAPIService.instance;
//   }

//   /**
//    * Tìm kiếm định nghĩa từ
//    */
//   async searchWord(word: string): Promise<ParsedWordData> {
//     try {
//       const response = await this.axiosInstance.get<OxfordResponse>(
//         `/entries/${OXFORD_CONFIG.LANGUAGE}/${word.toLowerCase()}`
//       );

//       return this.parseWordData(response.data);
//     } catch (error: any) {
//       if (error.status === 404) {
//         throw new Error(ERROR_MESSAGES.NOT_FOUND);
//       }
//       throw error;
//     }
//   }

//   /**
//    * Lấy thông tin phát âm
//    */
//   async getPronunciation(word: string): Promise<{
//     phoneticSpelling: string;
//     audioUrl: string;
//   } | null> {
//     try {
//       const response = await this.axiosInstance.get<OxfordResponse>(
//         `/entries/${OXFORD_CONFIG.LANGUAGE}/${word.toLowerCase()}`
//       );

//       const pronunciation = response.data.results[0]?.lexicalEntries[0]
//         ?.entries[0]?.pronunciations?.[0];

//       if (!pronunciation) return null;

//       return {
//         phoneticSpelling: pronunciation.phoneticSpelling,
//         audioUrl: pronunciation.audioFile,
//       };
//     } catch (error) {
//       return null;
//     }
//   }

//   /**
//    * Lấy từ đồng nghĩa
//    */
//   async getSynonyms(word: string): Promise<string[]> {
//     try {
//       const response = await this.axiosInstance.get(
//         `/entries/${OXFORD_CONFIG.LANGUAGE}/${word.toLowerCase()}/synonyms`
//       );

//       const synonyms: string[] = [];
//       const results = response.data.results;

//       results.forEach((result: any) => {
//         result.lexicalEntries?.forEach((entry: any) => {
//           entry.entries?.forEach((e: any) => {
//             e.senses?.forEach((sense: any) => {
//               sense.synonyms?.forEach((syn: any) => {
//                 if (syn.text && !synonyms.includes(syn.text)) {
//                   synonyms.push(syn.text);
//                 }
//               });
//             });
//           });
//         });
//       });

//       return synonyms.slice(0, 5); // Giới hạn 5 từ
//     } catch (error) {
//       return [];
//     }
//   }

//   /**
//    * Lấy từ trái nghĩa
//    */
//   async getAntonyms(word: string): Promise<string[]> {
//     try {
//       const response = await this.axiosInstance.get(
//         `/entries/${OXFORD_CONFIG.LANGUAGE}/${word.toLowerCase()}/antonyms`
//       );

//       const antonyms: string[] = [];
//       const results = response.data.results;

//       results.forEach((result: any) => {
//         result.lexicalEntries?.forEach((entry: any) => {
//           entry.entries?.forEach((e: any) => {
//             e.senses?.forEach((sense: any) => {
//               sense.antonyms?.forEach((ant: any) => {
//                 if (ant.text && !antonyms.includes(ant.text)) {
//                   antonyms.push(ant.text);
//                 }
//               });
//             });
//           });
//         });
//       });

//       return antonyms.slice(0, 5);
//     } catch (error) {
//       return [];
//     }
//   }

//   /**
//    * Lấy câu ví dụ
//    */
//   async getExamples(word: string, limit: number = 5): Promise<string[]> {
//     try {
//       const response = await this.axiosInstance.get<OxfordResponse>(
//         `/entries/${OXFORD_CONFIG.LANGUAGE}/${word.toLowerCase()}`
//       );

//       const examples: string[] = [];
//       const results = response.data.results;

//       results.forEach((result) => {
//         result.lexicalEntries?.forEach((entry) => {
//           entry.entries?.forEach((e) => {
//             e.senses?.forEach((sense) => {
//               sense.examples?.forEach((ex) => {
//                 if (ex.text && !examples.includes(ex.text) && examples.length < limit) {
//                   examples.push(ex.text);
//                 }
//               });
//             });
//           });
//         });
//       });

//       return examples;
//     } catch (error) {
//       return [];
//     }
//   }

//   /**
//    * Parse dữ liệu từ Oxford API response
//    */
//   private parseWordData(data: OxfordResponse): ParsedWordData {
//     const result = data.results[0];
//     const lexicalEntry = result.lexicalEntries[0];
//     const entry = lexicalEntry.entries[0];

//     // Pronunciation
//     const pronunciation = entry.pronunciations?.[0] || null;

//     // Definitions - Lấy tất cả definitions và gộp lại
//     const definitions: string[] = [];
//     lexicalEntry.entries.forEach((e) => {
//       e.senses.forEach((s) => {
//         if (s.definitions) {
//           definitions.push(...s.definitions);
//         }
//       });
//     });

//     // Gộp các definitions lại thành 1 string (hoặc lấy definition đầu tiên)
//     const definition = definitions.length > 0 
//       ? definitions.slice(0, 3).join('; ') // Gộp 3 definitions đầu, phân cách bằng ';'
//       : 'No definition available';

//     // Examples
//     const examples: string[] = [];
//     lexicalEntry.entries.forEach((e) => {
//       e.senses.forEach((s) => {
//         if (s.examples) {
//           s.examples.forEach((ex) => {
//             if (examples.length < 5) {
//               examples.push(ex.text);
//             }
//           });
//         }
//       });
//     });

//     // Synonyms
//     const synonyms: string[] = [];
//     lexicalEntry.entries.forEach((e) => {
//       e.senses.forEach((s) => {
//         if (s.synonyms) {
//           s.synonyms.forEach((syn) => {
//             if (synonyms.length < 5 && !synonyms.includes(syn.text)) {
//               synonyms.push(syn.text);
//             }
//           });
//         }
//       });
//     });

//     // Antonyms
//     const antonyms: string[] = [];
//     lexicalEntry.entries.forEach((e) => {
//       e.senses.forEach((s) => {
//         if (s.antonyms) {
//           s.antonyms.forEach((ant) => {
//             if (antonyms.length < 5 && !antonyms.includes(ant.text)) {
//               antonyms.push(ant.text);
//             }
//           });
//         }
//       });
//     });

//     return {
//       word: result.word || result.id || '',
//       pronunciation: pronunciation?.phoneticSpelling || '',
//       audioUrl: pronunciation?.audioFile || '',
//       definition,
//       examples,
//       lexicalCategory: lexicalEntry.lexicalCategory?.text || lexicalEntry.lexicalCategory?.id || 'unknown',
//       synonyms: synonyms.length > 0 ? synonyms : undefined,
//       antonyms: antonyms.length > 0 ? antonyms : undefined,
//     };
//   }

//   /**
//    * Kiểm tra kết nối API
//    */
//   async testConnection(): Promise<boolean> {
//     try {
//       await this.searchWord('test');
//       return true;
//     } catch (error) {
//       return false;
//     }
//   }
// }

// export default OxfordAPIService.getInstance();