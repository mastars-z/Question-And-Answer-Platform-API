
import { prisma } from "../config/database.js";

export async function voteOnAnswer(answerId, authorId, voteType) {
    const answer = await prisma.answer.findUnique({
        where: { id: answerId }
    });

    if (!answer) {
        return null;
    }

    // Prevent users from voting on their own answers.
    if (answer.authorId === authorId) {
        return { forbidden: true };
    }

    const existingVote = await prisma.vote.findUnique({
        where: {
            authorId_answerId: {
                authorId,
                answerId
            }
        }
    });

    let reputationChange = 0;

    if (existingVote === null) {
        if (voteType === "UP") {
            reputationChange += 2;
        } else {
            reputationChange -= 1;
        }
    } else if (existingVote.voteType === "UP") {
        if (voteType === "DOWN") {
            reputationChange -= 3;
        }
    } else if (existingVote.voteType === "DOWN") {
        if (voteType === "UP") {
            reputationChange += 3;
        }
    }

    return prisma.$transaction(async (tx) => {
        const vote = await tx.vote.upsert({
            where: {
                authorId_answerId: {
                    authorId,
                    answerId
                }
            },
            update: {
                voteType
            },
            create: {
                answerId,
                authorId,
                voteType
            }
        });

        if (reputationChange !== 0) {
            await tx.reputationEvent.create({
                data: {
                    userId: answer.authorId,
                    actorId: authorId,
                    answerId,
                    eventType:
                        voteType === "UP"
                            ? "ANSWER_UPVOTED"
                            : "ANSWER_DOWNVOTED",
                    points: reputationChange
                }
            });

            await tx.user.update({
                where: { id: answer.authorId },
                data: {
                    reputation: {
                        increment: reputationChange
                    }
                }
            });
        }

        return vote;
    });
}

export async function voteOnQuestion(questionId, authorId, voteType) {
    const question = await prisma.question.findUnique({
        where: { id: questionId }
    });

    if (!question) {
        return null;
    }

    // Prevent users from voting on their own questions.
    if (question.authorId === authorId) {
        return { forbidden: true };
    }

    return prisma.vote.upsert({
        where: {
            authorId_questionId: {
                authorId,
                questionId
            }
        },
        update: {
            voteType
        },
        create: {
            questionId,
            authorId,
            voteType
        }
    });
}
