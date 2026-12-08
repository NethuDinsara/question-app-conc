import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

public class Unit20Example1 {
    public static void main(String[] args) throws Exception {
        record Point(int x, int y) {}
        Point p = new Point(3, 4);
        Optional<Point> found = Optional.of(p);
        System.out.println(found.orElseThrow().x());
        Runnable r = () -> System.out.println(p.y());
        r.run();
        Optional<String> missing = Optional.empty();
        System.out.println(missing.orElse("No value"));
    }
}
