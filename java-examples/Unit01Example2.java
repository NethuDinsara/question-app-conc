import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit01Example2 {
    public static void main(String[] args) throws Exception {
        Thread a = new Thread(() -> System.out.print("A"));
        Thread b = new Thread(() -> System.out.print("B"));
        a.start(); b.start();
        a.join(); b.join();
        System.out.println("!");
    }
}
