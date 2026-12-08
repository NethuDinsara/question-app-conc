import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit03Example1 {
    public static void main(String[] args) throws Exception {
        class Score {
            private int points;
            synchronized void add(int n) { points += n; }
            synchronized int read() { return points; }
        }
        Score s = new Score();
        Thread a = new Thread(() -> s.add(7));
        Thread b = new Thread(() -> s.add(4));
        a.start(); b.start();
        a.join(); b.join();
        System.out.println(s.read());
    }
}
