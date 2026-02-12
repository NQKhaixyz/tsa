export interface QuestionDetail {
  id: number;
  content: string;
  type: string;
  difficultyLevel: number;
  options: string[];
  correctAnswer: string;
  explanation: string;
  imageUrl?: string;
  topicId: number;
  topicName: string;
  createdAt: string;
}
