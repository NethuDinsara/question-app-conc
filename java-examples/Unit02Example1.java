import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit02Example1 {
    public static void main(String[] args) throws Exception {
        class Holder {
            int number;
            volatile boolean published;
        }
        Holder h = new Holder();
        Thread writer = new Thread(() -> {
            h.number = 42;
            h.published = true;
        });
        writer.start();
        writer.join();
        System.out.println(h.number);
    }
}
