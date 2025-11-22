from service.faiss import get_response_from_llm

# Ask query
print("Welcome to ASK RAG Bot")
count = 5
while count > 0:
    question = input("Enter your query: ")
    print(get_response_from_llm(question=question))
    count -= 1

