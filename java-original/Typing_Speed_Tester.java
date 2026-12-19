import java.io.*;
import java.nio.file.*;
import java.util.*;

public class Typing_Speed_Tester
{
    Scanner sc = new Scanner(System.in);
    Random random = new Random();
    String randomParagraph;
    String input;
    double bestWpm = 0.0;
    int roundsPlayed = 0;

    public boolean ParagraphExtractor() 
    {
        String filePath = "paragraph.txt";
        try 
        {
            String content = new String(Files.readAllBytes(Paths.get(filePath)));
            if (content.trim().isEmpty()) 
            {
                System.out.println("No paragraphs found in the file.");
                return false;
            }
            String[] paragraphs = content.trim().split("\\r?\\n\\s*\\r?\\n");
            randomParagraph = paragraphs[random.nextInt(paragraphs.length)].trim();
            return true;
        }
        catch (IOException e) 
        {
            System.out.println("Error reading file: " + e.getMessage());
            return false;
        }
    }

    public int calculateErrors(String os, String ts)
    {
        String[] origWords = os.trim().split("\\s+");
        String[] typedWords = ts.trim().isEmpty() ? new String[0] : ts.trim().split("\\s+");

        int error = 0;
        int maxWords = Math.max(origWords.length, typedWords.length);

        for (int i = 0; i < maxWords; i++)
        {
            String w1 = i < origWords.length ? origWords[i] : "";
            String w2 = i < typedWords.length ? typedWords[i] : "";

            for (int j = 0; j < Math.min(w1.length(), w2.length()); j++)
            {
                if (w1.charAt(j) != w2.charAt(j))
                    error++;
            }
            error += Math.abs(w1.length() - w2.length());
        }
        return error;
    }

    public void compareTexts(String os, String ts)
    {
        String[] origWords = os.trim().split("\\s+");
        String[] typedWords = ts.trim().isEmpty() ? new String[0] : ts.trim().split("\\s+");

        int maxWords = Math.max(origWords.length, typedWords.length);

        for (int i = 0; i < maxWords; i++)
        {
            String w1 = i < origWords.length ? origWords[i] : "";
            String w2 = i < typedWords.length ? typedWords[i] : "";

            int maxLen = Math.max(w1.length(), w2.length());
            for (int j = 0; j < maxLen; j++)
            {
                if (j < w1.length() && j < w2.length() && w1.charAt(j) == w2.charAt(j))
                    System.out.print(w1.charAt(j));
                else
                    System.out.print("_");
            }
            System.out.print(" ");
        }
        System.out.println();
    }

    public void TST()
    {
        sc.nextLine();
        System.out.println("\nStart Typing.... Best of Luck");
        long startTime = System.currentTimeMillis();
        input = sc.nextLine();
        long endTime = System.currentTimeMillis();

        double wpm = 0.0;
        double total_time = (endTime - startTime) / 1000.0;
        if (total_time > 0)
        {
            wpm = (input.length() / 5.0) / (total_time / 60.0);
        }

        int total_errors = calculateErrors(randomParagraph, input);
        int totalChars = randomParagraph.replaceAll("\\s+", "").length();
        double accuracy = Math.max(0.0, ((double)(totalChars - total_errors) / totalChars) * 100);

        roundsPlayed++;
        boolean isNewBest = false;
        if (wpm > bestWpm)
        {
            bestWpm = wpm;
            isNewBest = (roundsPlayed > 1);
        }

        System.out.println("\nOriginal text:");
        System.out.println(randomParagraph);
        System.out.println("\nTyped text:");
        System.out.println(input);
        System.out.printf("%nTime Taken: %.2f seconds%n", total_time);
        System.out.printf("Your Speed: %.2f WPM%n", wpm);
        System.out.printf("Accuracy: %.2f%%%n", accuracy);
        System.out.println("Total Number of Errors: " + total_errors);
        System.out.printf("Session Best WPM: %.2f%n", bestWpm);
        if (isNewBest)
        {
            System.out.println("New session high score!");
        }
        System.out.println("\nDetailed Comparison:");
        compareTexts(randomParagraph, input);
    }

    public void run()
    {
        System.out.println("----------Welcome to Typing Speed Tester----------");
        System.out.println("   ~Test yourself for how fast you can type~");

        System.out.println("If you are ready to type press enter");
        sc.nextLine();

        String choice;
        do
        {
            if (!ParagraphExtractor()) 
            {
                return;
            }
            System.out.println("\nHere's your paragraph:");
            System.out.println("//" + randomParagraph + "//");

            System.out.println("Press enter and start typing if you are ready...");
            TST();

            System.out.print("\nDo you want to try again? (y/n): ");
            choice = sc.nextLine().trim();
        }
        while (choice.equalsIgnoreCase("y") || choice.equalsIgnoreCase("yes"));

        System.out.printf("%nThanks for playing! Rounds completed: %d | Best WPM: %.2f%n", roundsPlayed, bestWpm);
    }

    public static void main(String[] args)
    {
        new Typing_Speed_Tester().run();
    }
}